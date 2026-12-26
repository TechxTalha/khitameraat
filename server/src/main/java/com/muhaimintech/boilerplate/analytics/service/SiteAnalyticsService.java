package com.muhaimintech.boilerplate.analytics.service;

import com.muhaimintech.boilerplate.analytics.dto.SiteAnalyticsDtos.*;
import com.muhaimintech.boilerplate.analytics.model.SiteDeviceType;
import com.muhaimintech.boilerplate.analytics.model.SiteEvent;
import com.muhaimintech.boilerplate.analytics.model.SiteEventType;
import com.muhaimintech.boilerplate.analytics.repository.SiteEventRepository;
import com.muhaimintech.boilerplate.content.model.TeamMember;
import com.muhaimintech.boilerplate.content.model.Testimonial;
import com.muhaimintech.boilerplate.content.repository.TeamMemberRepository;
import com.muhaimintech.boilerplate.content.repository.TestimonialRepository;
import com.muhaimintech.boilerplate.leads.model.LeadChannel;
import com.muhaimintech.boilerplate.leads.model.LeadInquiry;
import com.muhaimintech.boilerplate.leads.model.LeadStatus;
import com.muhaimintech.boilerplate.leads.repository.LeadInquiryRepository;
import com.muhaimintech.boilerplate.leads.service.PunjabCityCatalog;
import com.muhaimintech.boilerplate.media.repository.MediaAssetRepository;
import com.muhaimintech.boilerplate.portfolio.model.Project;
import com.muhaimintech.boilerplate.portfolio.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SiteAnalyticsService {

    private static final ZoneId PKT_ZONE = ZoneId.of("Asia/Karachi");
    private static final DateTimeFormatter DATE_LABEL_FMT = DateTimeFormatter.ofPattern("dd MMM", Locale.ENGLISH);
    private static final int RATE_LIMIT_MAX_EVENTS = 120;
    private static final long RATE_LIMIT_WINDOW_MS = 60_000L;

    private static final List<String> BOT_TOKENS = List.of(
            "googlebot", "bingbot", "baiduspider", "yandexbot", "ahrefsbot",
            "semrushbot", "slurp", "duckduckbot", "facebookexternalhit",
            "twitterbot", "linkedinbot", "petalbot", "bytespider"
    );

    private static final Map<String, String> FRIENDLY_ROUTE_NAMES = Map.of(
            "/", "Home",
            "/services", "Services",
            "/projects", "Portfolio Showcase",
            "/team", "Leadership & Team",
            "/testimonials", "Client Testimonials",
            "/consultation", "Free Consultation",
            "/contact", "Contact & Inquiry"
    );

    private final SiteEventRepository eventRepository;
    private final LeadInquiryRepository leadRepository;
    private final ProjectRepository projectRepository;
    private final TeamMemberRepository teamRepository;
    private final TestimonialRepository testimonialRepository;
    private final MediaAssetRepository mediaRepository;
    private final PunjabCityCatalog punjabCityCatalog;
    private final String hashSalt;
    private final ConcurrentHashMap<String, Deque<Long>> rateWindows = new ConcurrentHashMap<>();

    public SiteAnalyticsService(
            SiteEventRepository eventRepository,
            LeadInquiryRepository leadRepository,
            ProjectRepository projectRepository,
            TeamMemberRepository teamRepository,
            TestimonialRepository testimonialRepository,
            MediaAssetRepository mediaRepository,
            PunjabCityCatalog punjabCityCatalog,
            @Value("${jwt.secret}") String hashSalt
    ) {
        this.eventRepository = eventRepository;
        this.leadRepository = leadRepository;
        this.projectRepository = projectRepository;
        this.teamRepository = teamRepository;
        this.testimonialRepository = testimonialRepository;
        this.mediaRepository = mediaRepository;
        this.punjabCityCatalog = punjabCityCatalog;
        this.hashSalt = hashSalt;
    }

    @Transactional
    public void recordEvent(TrackEventRequestDto request, String clientIp, String userAgent) {
        if (isCrawler(userAgent) || !allowEventRate(clientIp)) {
            return;
        }

        String normalizedPath = normalizePath(request.path());
        if (normalizedPath == null || normalizedPath.startsWith("/admin")) {
            return;
        }

        SiteEventType eventType = SiteEventType.fromValue(request.eventType());
        SiteEvent event = new SiteEvent();
        event.setEventType(eventType);
        event.setPath(normalizedPath);
        event.setTargetLabel(trimLimit(request.targetLabel(), 160));
        event.setReferrerHost(normalizeReferrerHost(request.referrerHost()));
        event.setUtmSource(trimLimit(request.utmSource(), 80));
        event.setDeviceType(classifyDevice(userAgent));
        event.setVisitorHash(computeDailyVisitorHash(clientIp, userAgent));

        eventRepository.save(event);
    }

    @Transactional(readOnly = true)
    public AnalyticsOverviewDto getOverview(int requestedDays) {
        int rangeDays = normalizeRangeDays(requestedDays);
        LocalDate todayPkt = LocalDate.now(PKT_ZONE);
        LocalDate startDate = todayPkt.minusDays(rangeDays - 1L);
        Instant sinceInstant = startDate.atStartOfDay(PKT_ZONE).toInstant();

        List<SiteEvent> events = eventRepository.findAllByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(sinceInstant);
        List<LeadInquiry> allLeads = leadRepository.findAll();

        long totalPageViews = 0;
        long todayPageViews = 0;
        Set<String> uniqueVisitorsAll = new HashSet<>();
        Set<String> uniqueVisitorsToday = new HashSet<>();

        long whatsappClicks = 0;
        long whatsappMenuOpens = 0;
        long callClicks = 0;
        long emailClicks = 0;
        long popupShownCount = 0;
        long popupSubmittedCount = 0;
        long popupDismissedCount = 0;
        long aiChatOpens = 0;
        long aiChatMessages = 0;
        long aiChatLeads = 0;

        Map<LocalDate, DayAccumulator> dayBuckets = new LinkedHashMap<>();
        for (int i = 0; i < rangeDays; i++) {
            LocalDate day = startDate.plusDays(i);
            dayBuckets.put(day, new DayAccumulator());
        }

        Map<SiteDeviceType, Long> deviceCounts = new EnumMap<>(SiteDeviceType.class);
        Map<String, RouteAccumulator> pageAccumulators = new HashMap<>();
        Map<String, RouteAccumulator> projectSlugAccumulators = new HashMap<>();
        Map<String, SourceAccumulator> sourceAccumulators = new HashMap<>();
        Map<String, Long> engagementTargetCounts = new HashMap<>();

        for (SiteEvent event : events) {
            LocalDate eventDay = event.getCreatedAt().atZone(PKT_ZONE).toLocalDate();
            DayAccumulator dayAcc = dayBuckets.get(eventDay);
            boolean isToday = todayPkt.equals(eventDay);
            String visitorHash = event.getVisitorHash();

            switch (event.getEventType()) {
                case PAGE_VIEW -> {
                    totalPageViews++;
                    uniqueVisitorsAll.add(visitorHash);
                    if (isToday) {
                        todayPageViews++;
                        uniqueVisitorsToday.add(visitorHash);
                    }
                    if (dayAcc != null) {
                        dayAcc.pageViews++;
                        dayAcc.uniqueVisitors.add(visitorHash);
                    }
                    deviceCounts.merge(event.getDeviceType(), 1L, Long::sum);

                    RouteAccumulator routeAcc = pageAccumulators.computeIfAbsent(
                            event.getPath(), k -> new RouteAccumulator()
                    );
                    routeAcc.count++;
                    routeAcc.uniqueVisitors.add(visitorHash);

                    if (event.getPath().startsWith("/projects/") && event.getPath().length() > "/projects/".length()) {
                        String slug = event.getPath().substring("/projects/".length());
                        RouteAccumulator projAcc = projectSlugAccumulators.computeIfAbsent(
                                slug, k -> new RouteAccumulator()
                        );
                        projAcc.count++;
                        projAcc.uniqueVisitors.add(visitorHash);
                    }

                    String sourceKey = resolveSourceLabel(event);
                    SourceAccumulator srcAcc = sourceAccumulators.computeIfAbsent(
                            sourceKey, k -> new SourceAccumulator()
                    );
                    srcAcc.count++;
                    srcAcc.uniqueVisitors.add(visitorHash);
                }
                case WHATSAPP_OPEN -> whatsappMenuOpens++;
                case WHATSAPP_CLICK -> {
                    whatsappClicks++;
                    if (dayAcc != null) dayAcc.engagementClicks++;
                    recordEngagementTarget(engagementTargetCounts, event.getTargetLabel(), "WhatsApp Desk");
                }
                case CALL_CLICK -> {
                    callClicks++;
                    if (dayAcc != null) dayAcc.engagementClicks++;
                    recordEngagementTarget(engagementTargetCounts, event.getTargetLabel(), "Direct Phone Link");
                }
                case EMAIL_CLICK -> {
                    emailClicks++;
                    if (dayAcc != null) dayAcc.engagementClicks++;
                    recordEngagementTarget(engagementTargetCounts, event.getTargetLabel(), "Studio Email Link");
                }
                case POPUP_SHOWN -> popupShownCount++;
                case POPUP_SUBMITTED -> popupSubmittedCount++;
                case POPUP_DISMISSED -> popupDismissedCount++;
                case AI_CHAT_OPEN -> aiChatOpens++;
                case AI_CHAT_MESSAGE -> {
                    aiChatMessages++;
                    if (dayAcc != null) dayAcc.engagementClicks++;
                }
                case AI_CHAT_LEAD -> {
                    aiChatLeads++;
                    if (dayAcc != null) dayAcc.engagementClicks++;
                }
            }
        }

        // Aggregate Lead Pipeline & Demand Breakdowns
        long totalConsultations = 0;
        long newConsultations = 0;
        long contactedConsultations = 0;
        long verifiedConsultations = 0;
        long totalEmailInquiries = 0;
        long newEmailInquiries = 0;

        Map<String, Long> cityCounts = new HashMap<>();
        Map<String, Long> scopeCounts = new HashMap<>();

        for (LeadInquiry lead : allLeads) {
            if (lead.getCreatedAt() != null) {
                LocalDate leadDay = lead.getCreatedAt().atZone(PKT_ZONE).toLocalDate();
                DayAccumulator dayAcc = dayBuckets.get(leadDay);
                if (dayAcc != null) {
                    dayAcc.leadsCount++;
                }
            }

            boolean isConsultation = lead.getChannel() == LeadChannel.CONSULTATION_POPUP;
            if (isConsultation) {
                totalConsultations++;
                if (lead.getStatus() == LeadStatus.NEW) newConsultations++;
                else if (lead.getStatus() == LeadStatus.CONTACTED) contactedConsultations++;
                else if (lead.getStatus() == LeadStatus.VERIFIED || lead.getStatus() == LeadStatus.ARCHIVED) {
                    verifiedConsultations++;
                }

                if (lead.getLocation() != null && !lead.getLocation().isBlank()) {
                    cityCounts.merge(toDisplayCity(lead.getLocation()), 1L, Long::sum);
                }
                if (lead.getServiceType() != null && !lead.getServiceType().isBlank()) {
                    scopeCounts.merge(normalizeScope(lead.getServiceType()), 1L, Long::sum);
                }
            } else {
                totalEmailInquiries++;
                if (lead.getStatus() == LeadStatus.NEW) newEmailInquiries++;
            }
        }

        int popupConversionRatePercent = popupShownCount > 0
                ? (int) Math.min(100, Math.round((popupSubmittedCount * 100.0) / popupShownCount))
                : 0;

        List<DailyTrafficPointDto> dailySeries = new ArrayList<>(dayBuckets.size());
        for (Map.Entry<LocalDate, DayAccumulator> entry : dayBuckets.entrySet()) {
            LocalDate day = entry.getKey();
            DayAccumulator acc = entry.getValue();
            dailySeries.add(new DailyTrafficPointDto(
                    day.toString(),
                    DATE_LABEL_FMT.format(day),
                    acc.pageViews,
                    acc.uniqueVisitors.size(),
                    acc.engagementClicks,
                    acc.leadsCount
            ));
        }

        List<DeviceShareDto> deviceBreakdown = buildDeviceBreakdown(deviceCounts, totalPageViews);
        List<RankedMetricDto> topPages = buildTopPages(pageAccumulators);
        List<RankedMetricDto> topProjects = buildTopProjects(projectSlugAccumulators);
        List<RankedMetricDto> topSources = buildTopSources(sourceAccumulators);
        List<RankedMetricDto> engagementTargets = sortCountMap(engagementTargetCounts, null, 6);
        List<RankedMetricDto> topCities = sortCountMap(cityCounts, null, 6);
        List<RankedMetricDto> topScopes = sortCountMap(scopeCounts, null, 6);

        // Inventory & WebP Media Footprint
        List<Project> allProjects = projectRepository.findAll();
        long publishedProjects = allProjects.stream().filter(Project::isPublished).count();
        long publishedTeamMembers = teamRepository.findAll().stream().filter(TeamMember::isPublished).count();
        long featuredTestimonials = testimonialRepository.findAll().stream()
                .filter(t -> t.isPublished() && t.isFeatured())
                .count();
        long totalMediaAssets = mediaRepository.count();
        long unusedMediaAssets = mediaRepository.findUnusedAssets(Pageable.ofSize(1)).getTotalElements();
        double mediaStorageMb = Math.round((mediaRepository.sumTotalStorageBytes() / (1024.0 * 1024.0)) * 10.0) / 10.0;

        return new AnalyticsOverviewDto(
                rangeDays,
                new TrafficMetricsDto(
                        totalPageViews,
                        uniqueVisitorsAll.size(),
                        todayPageViews,
                        uniqueVisitorsToday.size(),
                        whatsappClicks,
                        whatsappMenuOpens,
                        callClicks,
                        emailClicks,
                        popupShownCount,
                        popupSubmittedCount,
                        popupDismissedCount,
                        popupConversionRatePercent,
                        aiChatOpens,
                        aiChatMessages,
                        aiChatLeads
                ),
                new LeadPipelineSummaryDto(
                        totalConsultations,
                        newConsultations,
                        contactedConsultations,
                        verifiedConsultations,
                        totalEmailInquiries,
                        newEmailInquiries
                ),
                new CmsInventoryDto(
                        publishedProjects,
                        allProjects.size(),
                        publishedTeamMembers,
                        featuredTestimonials,
                        totalMediaAssets,
                        unusedMediaAssets,
                        mediaStorageMb
                ),
                dailySeries,
                deviceBreakdown,
                topPages,
                topProjects,
                topSources,
                engagementTargets,
                topCities,
                topScopes
        );
    }

    private List<DeviceShareDto> buildDeviceBreakdown(Map<SiteDeviceType, Long> counts, long totalViews) {
        List<DeviceShareDto> result = new ArrayList<>(3);
        for (SiteDeviceType device : List.of(SiteDeviceType.MOBILE, SiteDeviceType.DESKTOP, SiteDeviceType.TABLET)) {
            long count = counts.getOrDefault(device, 0L);
            int percent = totalViews > 0 ? (int) Math.round((count * 100.0) / totalViews) : 0;
            String label = switch (device) {
                case MOBILE -> "Mobile";
                case DESKTOP -> "Desktop";
                case TABLET -> "Tablet";
            };
            result.add(new DeviceShareDto(label, count, percent));
        }
        return result;
    }

    private List<RankedMetricDto> buildTopPages(Map<String, RouteAccumulator> routeAccumulators) {
        return routeAccumulators.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue().count, a.getValue().count))
                .limit(6)
                .map(entry -> {
                    String path = entry.getKey();
                    String friendly = FRIENDLY_ROUTE_NAMES.getOrDefault(
                            path,
                            path.startsWith("/projects/") ? "Project Dossier" : path
                    );
                    return new RankedMetricDto(
                            friendly,
                            path,
                            entry.getValue().count,
                            entry.getValue().uniqueVisitors.size()
                    );
                })
                .toList();
    }

    private List<RankedMetricDto> buildTopProjects(Map<String, RouteAccumulator> slugAccumulators) {
        if (slugAccumulators.isEmpty()) {
            return List.of();
        }
        Map<String, Project> bySlug = new HashMap<>();
        for (Project p : projectRepository.findAll()) {
            if (p.getSlug() != null) {
                bySlug.put(p.getSlug().toLowerCase(Locale.ROOT), p);
            }
        }

        return slugAccumulators.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue().count, a.getValue().count))
                .limit(6)
                .map(entry -> {
                    String slug = entry.getKey();
                    Project project = bySlug.get(slug.toLowerCase(Locale.ROOT));
                    String title = project != null ? project.getTitle() : slug;
                    String secondary = project != null
                            ? project.getCategory().name() + " · " + project.getLocation()
                            : "/projects/" + slug;
                    return new RankedMetricDto(
                            title,
                            secondary,
                            entry.getValue().count,
                            entry.getValue().uniqueVisitors.size()
                    );
                })
                .toList();
    }

    private List<RankedMetricDto> buildTopSources(Map<String, SourceAccumulator> sourceAccumulators) {
        return sourceAccumulators.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue().count, a.getValue().count))
                .limit(6)
                .map(entry -> new RankedMetricDto(
                        entry.getKey(),
                        null,
                        entry.getValue().count,
                        entry.getValue().uniqueVisitors.size()
                ))
                .toList();
    }

    private List<RankedMetricDto> sortCountMap(Map<String, Long> counts, String defaultSecondary, int limit) {
        return counts.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                .limit(limit)
                .map(e -> new RankedMetricDto(e.getKey(), defaultSecondary, e.getValue(), e.getValue()))
                .toList();
    }

    private void recordEngagementTarget(Map<String, Long> counts, String rawLabel, String fallbackLabel) {
        String label = (rawLabel != null && !rawLabel.isBlank()) ? rawLabel.trim() : fallbackLabel;
        counts.merge(label, 1L, Long::sum);
    }

    private String resolveSourceLabel(SiteEvent event) {
        if (event.getUtmSource() != null && !event.getUtmSource().isBlank()) {
            return "Campaign · " + event.getUtmSource();
        }
        if (event.getReferrerHost() != null && !event.getReferrerHost().isBlank()) {
            return event.getReferrerHost();
        }
        return "Direct / Bookmark";
    }

    private String normalizeScope(String serviceType) {
        String trimmed = serviceType.trim();
        if (trimmed.startsWith("Free Consultation · ")) {
            return trimmed.substring("Free Consultation · ".length()).trim();
        }
        return trimmed;
    }

    private String toDisplayCity(String rawCity) {
        Optional<String> canonical = punjabCityCatalog.resolveCanonical(rawCity);
        if (canonical.isPresent()) {
            return canonical.get();
        }
        String trimmed = rawCity.trim().replaceAll("\\s+", " ");
        String[] parts = trimmed.split(" ");
        StringBuilder out = new StringBuilder();
        for (String part : parts) {
            if (part.isEmpty()) continue;
            if (out.length() > 0) out.append(' ');
            out.append(Character.toUpperCase(part.charAt(0)))
                    .append(part.substring(1).toLowerCase(Locale.ROOT));
        }
        return out.toString();
    }

    private int normalizeRangeDays(int days) {
        if (days <= 7) return 7;
        if (days <= 30) return 30;
        return 90;
    }

    private boolean isCrawler(String userAgent) {
        if (userAgent == null || userAgent.isBlank()) return false;
        String lower = userAgent.toLowerCase(Locale.ROOT);
        for (String token : BOT_TOKENS) {
            if (lower.contains(token)) {
                return true;
            }
        }
        return false;
    }

    private boolean allowEventRate(String clientIp) {
        String key = (clientIp == null || clientIp.isBlank()) ? "unknown" : clientIp;
        long now = System.currentTimeMillis();
        Deque<Long> window = rateWindows.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (window) {
            while (!window.isEmpty() && (now - window.peekFirst()) > RATE_LIMIT_WINDOW_MS) {
                window.pollFirst();
            }
            if (window.size() >= RATE_LIMIT_MAX_EVENTS) {
                return false;
            }
            window.addLast(now);
            return true;
        }
    }

    private String normalizePath(String rawPath) {
        if (rawPath == null || rawPath.isBlank()) return null;
        String cleaned = rawPath.trim();
        int qIdx = cleaned.indexOf('?');
        if (qIdx >= 0) cleaned = cleaned.substring(0, qIdx);
        int hashIdx = cleaned.indexOf('#');
        if (hashIdx >= 0) cleaned = cleaned.substring(0, hashIdx);
        if (!cleaned.startsWith("/")) cleaned = "/" + cleaned;
        while (cleaned.length() > 1 && cleaned.endsWith("/")) {
            cleaned = cleaned.substring(0, cleaned.length() - 1);
        }
        return trimLimit(cleaned, 255);
    }

    private String normalizeReferrerHost(String rawReferrer) {
        String trimmed = trimLimit(rawReferrer, 120);
        if (trimmed == null) return null;
        String lower = trimmed.toLowerCase(Locale.ROOT)
                .replaceFirst("^https?://", "")
                .replaceFirst("^www\\.", "");
        int slashIdx = lower.indexOf('/');
        if (slashIdx >= 0) lower = lower.substring(0, slashIdx);
        int colonIdx = lower.indexOf(':');
        if (colonIdx >= 0) lower = lower.substring(0, colonIdx);
        if (lower.isBlank() || lower.equals("khitameraat.com") || lower.equals("localhost") || lower.equals("127.0.0.1")) {
            return null;
        }
        return lower;
    }

    private SiteDeviceType classifyDevice(String userAgent) {
        if (userAgent == null || userAgent.isBlank()) {
            return SiteDeviceType.DESKTOP;
        }
        String lower = userAgent.toLowerCase(Locale.ROOT);
        if (lower.contains("ipad") || lower.contains("tablet") || (lower.contains("android") && !lower.contains("mobile"))) {
            return SiteDeviceType.TABLET;
        }
        if (lower.contains("mobi") || lower.contains("iphone") || lower.contains("android")) {
            return SiteDeviceType.MOBILE;
        }
        return SiteDeviceType.DESKTOP;
    }

    private String computeDailyVisitorHash(String clientIp, String userAgent) {
        String dateKey = LocalDate.now(PKT_ZONE).toString();
        String raw = dateKey + "|" + (clientIp != null ? clientIp : "") + "|" + (userAgent != null ? userAgent : "") + "|" + hashSalt;
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                hex.append(Character.forDigit((b >> 4) & 0xF, 16));
                hex.append(Character.forDigit(b & 0xF, 16));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException ex) {
            return Integer.toHexString(raw.hashCode());
        }
    }

    private String trimLimit(String value, int maxLen) {
        if (value == null || value.isBlank()) return null;
        String trimmed = value.trim();
        return trimmed.length() > maxLen ? trimmed.substring(0, maxLen) : trimmed;
    }

    private static final class DayAccumulator {
        long pageViews;
        long engagementClicks;
        long leadsCount;
        final Set<String> uniqueVisitors = new HashSet<>();
    }

    private static final class RouteAccumulator {
        long count;
        final Set<String> uniqueVisitors = new HashSet<>();
    }

    private static final class SourceAccumulator {
        long count;
        final Set<String> uniqueVisitors = new HashSet<>();
    }
}
