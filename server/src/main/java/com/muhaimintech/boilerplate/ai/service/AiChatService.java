package com.muhaimintech.boilerplate.ai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.*;
import com.muhaimintech.boilerplate.ai.model.AiAssistantSettings;
import com.muhaimintech.boilerplate.ai.model.AiChatMessage;
import com.muhaimintech.boilerplate.ai.model.AiChatRole;
import com.muhaimintech.boilerplate.ai.model.AiChatSession;
import com.muhaimintech.boilerplate.ai.repository.AiAssistantSettingsRepository;
import com.muhaimintech.boilerplate.ai.repository.AiChatMessageRepository;
import com.muhaimintech.boilerplate.ai.repository.AiChatSessionRepository;
import com.muhaimintech.boilerplate.ai.service.OpenAiChatClient.StructuredAiOutput;
import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.content.model.TeamMember;
import com.muhaimintech.boilerplate.content.repository.TeamMemberRepository;
import com.muhaimintech.boilerplate.portfolio.model.Project;
import com.muhaimintech.boilerplate.portfolio.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AiChatService {

    private static final long SETTINGS_SINGLETON_ID = 1L;
    private static final int MAX_HISTORY_TURNS = 12;
    private static final int MAX_ACTIONS_PER_REPLY = 3;
    private static final Pattern CURRENCY_PATTERN = Pattern.compile(
            "(?i)(?:rs\\.?|pkr|rupees?|usd|\\$)\\s*\\d|\\d+(?:[.,]\\d+)?\\s*(?:lakh|lac|crore|million|k\\b|sq\\.?\\s*ft)"
    );

    private static final List<String> ALLOWED_NAV_PREFIXES = List.of(
            "/", "/about", "/services", "/projects", "/team", "/testimonials", "/consultation", "/contact"
    );

    private static final List<String> SUPPORT_KEYWORDS = List.of(
            "real support", "live support", "human", "agent", "representative",
            "talk to", "speak to", "real engineer", "whatsapp", "call me", "call desk",
            "phone number", "contact number", "get in touch", "rabta", "baat", "milna"
    );

    private static final List<String> PRICING_OR_CALLBACK_KEYWORDS = List.of(
            "price", "pricing", "cost", "rate", "rates", "estimate", "quote", "quotation",
            "budget", "boq", "kharcha", "kitna", "kitne", "paisa", "charges", "fee",
            "callback", "site visit", "visit", "consult"
    );

    private final AiAssistantSettingsRepository settingsRepository;
    private final AiChatSessionRepository sessionRepository;
    private final AiChatMessageRepository messageRepository;
    private final ProjectRepository projectRepository;
    private final TeamMemberRepository teamRepository;
    private final OpenAiChatClient openAiChatClient;
    private final ObjectMapper objectMapper;
    private final int rateLimitMaxRequests;
    private final long rateLimitWindowSeconds;
    private final String hashSalt;

    private final ConcurrentHashMap<String, Deque<Instant>> chatRateWindows = new ConcurrentHashMap<>();

    public AiChatService(
            AiAssistantSettingsRepository settingsRepository,
            AiChatSessionRepository sessionRepository,
            AiChatMessageRepository messageRepository,
            ProjectRepository projectRepository,
            TeamMemberRepository teamRepository,
            OpenAiChatClient openAiChatClient,
            ObjectMapper objectMapper,
            @Value("${app.ai.rate-limit-max-requests:25}") int rateLimitMaxRequests,
            @Value("${app.ai.rate-limit-window-seconds:900}") long rateLimitWindowSeconds,
            @Value("${jwt.secret}") String hashSalt
    ) {
        this.settingsRepository = settingsRepository;
        this.sessionRepository = sessionRepository;
        this.messageRepository = messageRepository;
        this.projectRepository = projectRepository;
        this.teamRepository = teamRepository;
        this.openAiChatClient = openAiChatClient;
        this.objectMapper = objectMapper;
        this.rateLimitMaxRequests = Math.max(1, rateLimitMaxRequests);
        this.rateLimitWindowSeconds = Math.max(30, rateLimitWindowSeconds);
        this.hashSalt = hashSalt;
    }

    @Transactional(readOnly = true)
    public AiPublicConfigDto getPublicConfig() {
        AiAssistantSettings settings = getOrSeedDefaultSettingsReadOnly();
        return new AiPublicConfigDto(
                settings.isEnabled(),
                openAiChatClient.isConfigured(),
                settings.getAssistantName(),
                settings.getWelcomeMessage(),
                parseStringList(settings.getStarterPromptsJson())
        );
    }

    @Transactional
    public AiChatResponseDto handleVisitorMessage(AiChatRequestDto request, String clientIp) {
        AiAssistantSettings settings = getOrCreateSettingsEntity();
        if (!settings.isEnabled()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AI Assistant is currently paused. Please use Direct WhatsApp or Request Free Consultation."
            );
        }

        checkChatRateLimit(clientIp);

        String userMessage = request.message().trim();
        String currentPage = sanitizePagePath(request.currentPage());
        AiChatSession session = resolveOrCreateSession(request.sessionId(), clientIp, currentPage);

        AiChatMessage userMsgEntity = new AiChatMessage();
        userMsgEntity.setSession(session);
        userMsgEntity.setRole(AiChatRole.USER);
        userMsgEntity.setContent(userMessage);
        messageRepository.save(userMsgEntity);

        List<AiChatMessage> recentMessages = messageRepository.findAllBySessionIdOrderByCreatedAtAscIdAsc(session.getId());
        List<Map<String, String>> llmMessages = buildConversationPayload(settings, currentPage, recentMessages);

        Optional<StructuredAiOutput> aiResult = openAiChatClient.isConfigured()
                ? openAiChatClient.requestStructuredReply(settings.getModelName(), settings.getTemperature(), llmMessages)
                : Optional.empty();

        boolean liveModelUsed = aiResult.isPresent();
        StructuredAiOutput rawOutput = aiResult.orElseGet(() -> buildKnowledgeGroundedFallback(settings, userMessage));
        StructuredAiOutput guardedOutput = applyGuardrailsAndDynamicActions(userMessage, rawOutput, liveModelUsed);

        AiChatMessage assistantMsgEntity = new AiChatMessage();
        assistantMsgEntity.setSession(session);
        assistantMsgEntity.setRole(AiChatRole.ASSISTANT);
        assistantMsgEntity.setContent(guardedOutput.reply());
        assistantMsgEntity.setActionsJson(toJsonQuietly(guardedOutput.actions()));
        assistantMsgEntity.setPromptsJson(toJsonQuietly(guardedOutput.suggestedPrompts()));
        messageRepository.save(assistantMsgEntity);

        session.setMessageCount(session.getMessageCount() + 2);
        session.setLastIntent(guardedOutput.intent());
        if (guardedOutput.summary() != null && !guardedOutput.summary().isBlank()) {
            session.setSummary(truncate(guardedOutput.summary(), 500));
        } else if (session.getSummary() == null || session.getSummary().isBlank()) {
            session.setSummary(truncate(userMessage, 180));
        }
        if (currentPage != null) {
            session.setLastPagePath(currentPage);
        }
        sessionRepository.save(session);

        return new AiChatResponseDto(
                session.getSessionUuid(),
                guardedOutput.reply(),
                guardedOutput.intent(),
                guardedOutput.actions(),
                guardedOutput.suggestedPrompts(),
                liveModelUsed
        );
    }

    @Transactional
    public void linkLeadToSession(String sessionUuid, Long leadId) {
        if (sessionUuid == null || sessionUuid.isBlank() || leadId == null) {
            return;
        }
        sessionRepository.findBySessionUuid(sessionUuid.trim()).ifPresent(session -> {
            session.setLeadId(leadId);
            sessionRepository.save(session);
        });
    }

    @Transactional(readOnly = true)
    public AiSettingsDto getAdminSettings() {
        AiAssistantSettings settings = getOrSeedDefaultSettingsReadOnly();
        return toSettingsDto(settings);
    }

    @Transactional
    public AiSettingsDto updateAdminSettings(AiSettingsUpdateDto dto) {
        AiAssistantSettings settings = getOrCreateSettingsEntity();
        settings.setEnabled(dto.enabled());
        settings.setAssistantName(dto.assistantName().trim());
        settings.setWelcomeMessage(dto.welcomeMessage().trim());
        settings.setSystemInstructions(dto.systemInstructions().trim());
        settings.setTrainingData(dto.trainingData().trim());
        settings.setModelName(dto.modelName().trim());
        settings.setTemperature(dto.temperature());

        List<String> cleanPrompts = new ArrayList<>();
        if (dto.starterPrompts() != null) {
            for (String p : dto.starterPrompts()) {
                if (p != null && !p.isBlank() && cleanPrompts.size() < 4) {
                    cleanPrompts.add(p.trim());
                }
            }
        }
        settings.setStarterPromptsJson(toJsonQuietly(cleanPrompts));
        return toSettingsDto(settingsRepository.save(settings));
    }

    @Transactional(readOnly = true)
    public PagedResponse<AiSessionSummaryDto> listAdminSessions(Pageable pageable) {
        Page<AiChatSession> page = sessionRepository.findAllByOrderByUpdatedAtDesc(pageable);
        return PagedResponse.from(page.map(s -> new AiSessionSummaryDto(
                s.getId(),
                s.getSessionUuid(),
                s.getLastPagePath(),
                s.getSummary(),
                s.getLastIntent(),
                s.getMessageCount(),
                s.getLeadId(),
                s.getCreatedAt(),
                s.getUpdatedAt()
        )));
    }

    @Transactional(readOnly = true)
    public AiSessionDetailDto getAdminSessionDetail(Long id) {
        AiChatSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Chat session not found."));

        List<AiMessageRecordDto> messages = messageRepository
                .findAllBySessionIdOrderByCreatedAtAscIdAsc(session.getId())
                .stream()
                .map(msg -> new AiMessageRecordDto(
                        msg.getId(),
                        msg.getRole().name(),
                        msg.getContent(),
                        parseActionsList(msg.getActionsJson()),
                        parseStringList(msg.getPromptsJson()),
                        msg.getCreatedAt()
                ))
                .toList();

        return new AiSessionDetailDto(
                session.getId(),
                session.getSessionUuid(),
                session.getLastPagePath(),
                session.getSummary(),
                session.getLastIntent(),
                session.getMessageCount(),
                session.getLeadId(),
                session.getCreatedAt(),
                session.getUpdatedAt(),
                messages
        );
    }

    private List<Map<String, String>> buildConversationPayload(
            AiAssistantSettings settings,
            String currentPage,
            List<AiChatMessage> history
    ) {
        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", buildSystemPrompt(settings, currentPage)));

        int startIdx = Math.max(0, history.size() - MAX_HISTORY_TURNS);
        for (int i = startIdx; i < history.size(); i++) {
            AiChatMessage msg = history.get(i);
            String openAiRole = msg.getRole() == AiChatRole.USER ? "user" : "assistant";
            messages.add(Map.of("role", openAiRole, "content", msg.getContent()));
        }
        return messages;
    }

    private String buildSystemPrompt(AiAssistantSettings settings, String currentPage) {
        StringBuilder sb = new StringBuilder();
        sb.append("Assistant Name: ").append(settings.getAssistantName()).append("\n\n");
        sb.append("### ADMIN INSTRUCTIONS ###\n")
                .append(settings.getSystemInstructions())
                .append("\n\n");

        sb.append("### CUSTOM TRAINING DATA ###\n")
                .append(settings.getTrainingData())
                .append("\n\n");

        sb.append("### LIVE PUBLISHED SITE PORTFOLIO & TEAM DATA ###\n");
        List<Project> publishedProjects = projectRepository.findAll().stream()
                .filter(Project::isPublished)
                .sorted(Comparator.comparingInt(Project::getDisplayOrder))
                .limit(12)
                .toList();
        if (!publishedProjects.isEmpty()) {
            sb.append("Published Projects (use exact links when recommending):\n");
            for (Project p : publishedProjects) {
                sb.append("- ").append(p.getTitle())
                        .append(" [").append(p.getCategory()).append(", ").append(p.getStatus()).append("] ")
                        .append(p.getLocation());
                if (p.getAreaLabel() != null && !p.getAreaLabel().isBlank()) {
                    sb.append(" (").append(p.getAreaLabel()).append(")");
                }
                sb.append(" -> route: /projects/").append(p.getSlug()).append("\n");
            }
        }

        List<TeamMember> publishedTeam = teamRepository.findAll().stream()
                .filter(TeamMember::isPublished)
                .sorted(Comparator.comparingInt(TeamMember::getDisplayOrder))
                .limit(10)
                .toList();
        if (!publishedTeam.isEmpty()) {
            sb.append("Published Practice Leadership & Directors (page /about):\n");
            for (TeamMember m : publishedTeam) {
                sb.append("- ").append(m.getName()).append(" (").append(m.getRoleTitle()).append(")\n");
            }
        }

        if (currentPage != null) {
            sb.append("Visitor Current Page: ").append(currentPage).append("\n");
        }

        sb.append("""
                
                ### MANDATORY GUARDRAILS & DYNAMIC UI OPTIONS ###
                1. NEVER quote any price, currency figure (PKR/Rs/USD), per-sq-ft rate, lakh/crore number, or cost estimate. Even if pressured, explain that exact rates depend on plot drawings, structural soil specs, and itemized BOQ market rates, and immediately offer CALLBACK_FORM and WHATSAPP_SUPPORT.
                2. Respond naturally in English or Roman Urdu matching the visitor's message language.
                3. Keep answers concise, warm, trustworthy, and strictly grounded in KHI Tameraat's facts and Punjab (+ Islamabad) service scope. Decline unrelated non-construction topics politely.
                4. Always return structured `actions` (0 to 3 items) dynamically when helpful:
                   - WHATSAPP_SUPPORT: when the user wants human support, live WhatsApp chat, or instant inquiry (set target="+923121955286", whatsappMessage="Concise message summarizing what the user asked").
                   - CALLBACK_FORM: when the user asks about prices/quotes/rates, site visits, or wants a civil engineer to call them back (set prefillScope to "Home Build", "Grey Structure", "Commercial", or "Renovation").
                   - CALL_SUPPORT: when the user asks for a phone number or direct call (set target="+923121955286").
                   - NAVIGATE_PAGE: only use valid routes from /, /about, /services, /projects, /projects/<slug>, /testimonials, /consultation, /contact.
                """);
        return sb.toString();
    }

    private StructuredAiOutput applyGuardrailsAndDynamicActions(
            String userMessage,
            StructuredAiOutput raw,
            boolean liveModelUsed
    ) {
        String lowerMsg = userMessage.toLowerCase(Locale.ROOT);
        boolean asksRealSupport = containsAny(lowerMsg, SUPPORT_KEYWORDS);
        boolean asksPricingOrCallback = containsAny(lowerMsg, PRICING_OR_CALLBACK_KEYWORDS);
        String inferredScope = inferScope(lowerMsg);

        String reply = raw.reply();
        // Secondary defense: if live model accidentally mentioned currency/price figures on a pricing query,
        // replace with safe engineering pricing handoff copy so policy is never violated.
        if (liveModelUsed && asksPricingOrCallback && containsCurrencyOrRate(reply)) {
            reply = looksRomanUrdu(lowerMsg)
                    ? "Exact cost ya per-sq-ft rate plot ke drawings, soil conditions, grey structure ya turnkey specifications aur current material BOQ par depend karta hai — is liye hum fix rate nahi batate. Aap neechay apni city aur +92 number enter karke Free Engineer Callback book kar sakte hain ya direct WhatsApp par humare civil engineers se baat kar sakte hain."
                    : "Exact construction costs depend on plot dimensions, structural requirements, and an itemized BOQ for grey structure or turnkey finishes, so we do not quote fixed figures in chat. You can book a Free Engineer Callback below or speak directly with our engineers on WhatsApp.";
        }

        List<AiActionDto> sanitizedActions = new ArrayList<>();
        Set<String> seenKeys = new HashSet<>();

        for (AiActionDto action : raw.actions()) {
            if (sanitizedActions.size() >= MAX_ACTIONS_PER_REPLY) break;
            AiActionDto normalized = normalizeAction(action, userMessage, inferredScope);
            if (normalized != null) {
                String dedupKey = normalized.type() + ":" + (normalized.target() != null ? normalized.target() : "");
                if (seenKeys.add(dedupKey)) {
                    sanitizedActions.add(normalized);
                }
            }
        }

        if (asksRealSupport && sanitizedActions.stream().noneMatch(a -> a.type() == AiActionType.WHATSAPP_SUPPORT)) {
            addActionIfRoom(sanitizedActions, seenKeys, new AiActionDto(
                    AiActionType.WHATSAPP_SUPPORT,
                    "Message on WhatsApp",
                    "+92 312 1955286 · Primary Desk",
                    "+923121955286",
                    inferredScope,
                    buildWhatsAppPrefill(userMessage)
            ));
        }

        if ((asksPricingOrCallback || asksRealSupport)
                && sanitizedActions.stream().noneMatch(a -> a.type() == AiActionType.CALLBACK_FORM)) {
            addActionIfRoom(sanitizedActions, seenKeys, new AiActionDto(
                    AiActionType.CALLBACK_FORM,
                    "Book a Free Callback",
                    "Share your Punjab city & +92 number",
                    "/consultation",
                    inferredScope,
                    null
            ));
        }

        if (asksRealSupport && sanitizedActions.stream().noneMatch(a -> a.type() == AiActionType.CALL_SUPPORT)) {
            addActionIfRoom(sanitizedActions, seenKeys, new AiActionDto(
                    AiActionType.CALL_SUPPORT,
                    "Call +92 312 1955286",
                    "Rawalpindi Studio Desk · Mon–Sat",
                    "+923121955286",
                    null,
                    null
            ));
        }

        return new StructuredAiOutput(
                reply,
                raw.intent(),
                raw.summary(),
                raw.suggestedPrompts(),
                sanitizedActions
        );
    }

    private AiActionDto normalizeAction(AiActionDto action, String userMessage, String inferredScope) {
        return switch (action.type()) {
            case WHATSAPP_SUPPORT -> new AiActionDto(
                    AiActionType.WHATSAPP_SUPPORT,
                    action.label(),
                    action.description() != null ? action.description() : "Direct WhatsApp support desk",
                    "+923121955286",
                    action.prefillScope() != null ? action.prefillScope() : inferredScope,
                    action.whatsappMessage() != null ? action.whatsappMessage() : buildWhatsAppPrefill(userMessage)
            );
            case CALLBACK_FORM -> new AiActionDto(
                    AiActionType.CALLBACK_FORM,
                    action.label(),
                    action.description() != null ? action.description() : "Enter name, Punjab city & +92 number",
                    "/consultation",
                    normalizeScopeOption(action.prefillScope(), inferredScope),
                    null
            );
            case CALL_SUPPORT -> new AiActionDto(
                    AiActionType.CALL_SUPPORT,
                    action.label(),
                    action.description() != null ? action.description() : "+92 312 1955286",
                    normalizeCallTarget(action.target()),
                    null,
                    null
            );
            case NAVIGATE_PAGE -> {
                String target = sanitizeSiteRoute(action.target());
                if (target == null) yield null;
                yield new AiActionDto(
                        AiActionType.NAVIGATE_PAGE,
                        action.label(),
                        action.description(),
                        target,
                        null,
                        null
                );
            }
        };
    }

    private StructuredAiOutput buildKnowledgeGroundedFallback(AiAssistantSettings settings, String userMessage) {
        String lower = userMessage.toLowerCase(Locale.ROOT);
        boolean romanUrdu = looksRomanUrdu(lower);
        boolean asksPricing = containsAny(lower, PRICING_OR_CALLBACK_KEYWORDS);
        boolean asksSupport = containsAny(lower, SUPPORT_KEYWORDS);
        String scope = inferScope(lower);

        List<AiActionDto> actions = new ArrayList<>();

        if (asksSupport && !asksPricing) {
            String reply = romanUrdu
                    ? "Bilkul — aap humare civil engineers se direct WhatsApp (+92 312 1955286) ya call par baat kar sakte hain, ya apna +92 number leave kar ke free callback schedule kar sakte hain."
                    : "You can speak directly with our civil engineering desk on WhatsApp (+92 312 1955286), call our Rawalpindi office during Mon–Sat hours, or request a free callback below.";
            actions.add(new AiActionDto(
                    AiActionType.WHATSAPP_SUPPORT,
                    "Message on WhatsApp",
                    "+92 312 1955286 · Primary Desk",
                    "+923121955286",
                    scope,
                    buildWhatsAppPrefill(userMessage)
            ));
            actions.add(new AiActionDto(
                    AiActionType.CALL_SUPPORT,
                    "Call +92 312 1955286",
                    "Satellite Town, Rawalpindi",
                    "+923121955286",
                    null,
                    null
            ));
            actions.add(new AiActionDto(
                    AiActionType.CALLBACK_FORM,
                    "Book a Free Callback",
                    null,
                    "/consultation",
                    scope,
                    null
            ));
            return new StructuredAiOutput(
                    reply,
                    "REAL_SUPPORT",
                    truncate(userMessage, 160),
                    List.of(),
                    actions
            );
        }

        if (asksPricing) {
            String reply = romanUrdu
                    ? "Construction aur BOQ ka exact estimate plot size, soil condition, drawing aur grey structure ya turnkey finishes par depend karta hai — is liye hum fix rates nahi batate. Aap neechay apni Punjab city aur +92 number submit kar ke humare engineer se free guidance le sakte hain."
                    : "Exact build costs depend on plot dimensions, structural requirements, and your choice of grey structure or turnkey finishes, so we prepare an itemized BOQ after reviewing your plot rather than quoting generic figures.";
            actions.add(new AiActionDto(
                    AiActionType.CALLBACK_FORM,
                    "Book a Free Callback",
                    null,
                    "/consultation",
                    scope,
                    null
            ));
            actions.add(new AiActionDto(
                    AiActionType.WHATSAPP_SUPPORT,
                    "Discuss on WhatsApp",
                    null,
                    "+923121955286",
                    scope,
                    buildWhatsAppPrefill(userMessage)
            ));
            return new StructuredAiOutput(
                    reply,
                    "PRICING_INQUIRY",
                    truncate(userMessage, 160),
                    romanUrdu
                            ? List.of("Grey Structure mein kya shamil hota hai?", "Completed projects dikhayein")
                            : List.of("What is included in Grey Structure?", "Show completed projects"),
                    actions
            );
        }

        if (containsAny(lower, List.of("grey", "gray", "turnkey", "marla", "kanal", "banwana", "banana", "bnana"))) {
            boolean specificPlotBuild = containsAny(lower, List.of("marla", "kanal", "banwana", "banana", "bnana"));
            String reply;
            if (romanUrdu) {
                reply = specificPlotBuild
                        ? "Hum 5 Marla se 2+ Kanal tak residences poore Punjab aur Islamabad mein **Grey Structure** aur **Full Turnkey** dono packages par banate hain.\n\n**Grey Structure** mein excavation, Grade-60 steel, lab-tested concrete, Class-A brick masonry, damp-proofing, concealed PPRC plumbing aur daily site engineer supervision shamil hoti hai — jabke **Turnkey** mein flooring, woodwork, kitchen/baths aur final finishes ke saath handover hota hai."
                        : "**Grey Structure** mein foundations, Grade-60 steel, lab-tested concrete pours, Class-A brick masonry, DPC/waterproofing, concealed PPRC plumbing aur electrical conduits shamil hote hain — rozana resident civil engineer ki supervision ke saath.\n\n**Full Turnkey** mein Grey Structure ke saath plaster, flooring, custom woodwork, kitchen/bath fixtures aur complete facade elevation bhi shamil hoti hai.";
            } else {
                reply = specificPlotBuild
                        ? "We build custom homes from 5 Marla to 2+ Kanal across Punjab and Islamabad under both **Grey Structure** and **Full Turnkey** models — supervised daily by a dedicated resident civil engineer using Grade-60 steel, Class-A kiln brick, and lab-tested concrete."
                        : "**Grey Structure** covers excavation, structural RCC with Grade-60 deformed steel, lab-tested concrete pours, Class-A kiln brick masonry, damp-proofing, concealed PPRC plumbing, electrical conduits, and daily resident engineer supervision.\n\n**Full Turnkey** adds interior plaster, tile/stone flooring, custom millwork, sanitary and electrical fixtures, exterior elevation finishes, and final key handover.";
            }
            if (specificPlotBuild) {
                actions.add(new AiActionDto(
                        AiActionType.CALLBACK_FORM,
                        "Plan This Plot With an Engineer",
                        null,
                        "/consultation",
                        "Home Build",
                        null
                ));
            }
            actions.add(new AiActionDto(
                    AiActionType.NAVIGATE_PAGE,
                    "See Services & Process",
                    null,
                    "/services",
                    null,
                    null
            ));
            return new StructuredAiOutput(
                    reply,
                    "CONSTRUCTION_METHOD",
                    truncate(userMessage, 160),
                    romanUrdu
                            ? List.of("3D design aur naksha service?", "Completed homes dikhayein")
                            : List.of("Do you handle 3D design & CDA/RDA approvals?", "Show completed residential projects"),
                    actions
            );
        }

        if (containsAny(lower, List.of("project", "portfolio", "built", "completed", "villa", "plaza", "examples", "samples", "our work", "past work", "recent work", "dikhao", "dikha"))) {
            List<Project> published = projectRepository.findAll().stream()
                    .filter(Project::isPublished)
                    .sorted(Comparator.comparingInt(Project::getDisplayOrder))
                    .toList();
            List<Project> matched = published.stream()
                    .filter(p -> lower.contains(p.getCategory().name().toLowerCase(Locale.ROOT))
                            || (p.getLocation() != null && lower.contains(p.getLocation().toLowerCase(Locale.ROOT)))
                            || (lower.contains("house") || lower.contains("ghar") || lower.contains("residential"))
                            && "RESIDENTIAL".equalsIgnoreCase(p.getCategory().name()))
                    .limit(3)
                    .toList();
            if (matched.isEmpty()) {
                matched = published.stream().limit(3).toList();
            }

            if (!matched.isEmpty()) {
                StringBuilder reply = new StringBuilder(romanUrdu
                        ? "Hamare recent completed aur ongoing projects mein yeh shamil hain:\n"
                        : "Here are selected projects delivered by KHI Tameraat:\n");
                for (Project p : matched) {
                    reply.append("• **").append(p.getTitle()).append("** — ")
                            .append(p.getLocation());
                    if (p.getAreaLabel() != null && !p.getAreaLabel().isBlank()) {
                        reply.append(" (").append(p.getAreaLabel()).append(")");
                    }
                    reply.append("\n");
                }
                actions.add(new AiActionDto(
                        AiActionType.NAVIGATE_PAGE,
                        "Browse All Projects",
                        null,
                        "/projects",
                        null,
                        null
                ));
                return new StructuredAiOutput(
                        reply.toString().trim(),
                        "PORTFOLIO_INQUIRY",
                        truncate(userMessage, 160),
                        romanUrdu
                                ? List.of("Grey Structure aur Turnkey mein farq?", "Engineer se callback book karein")
                                : List.of("How does Grey Structure work?", "Book a free engineer callback"),
                        actions
                );
            }
        }

        if (containsAny(lower, List.of("renovat", "remodel", "kitchen", "bath", "facade", "interior", "extension", "repair"))) {
            String reply = romanUrdu
                    ? "KHI Tameraat structural remodeling, purane ghar ki modern elevation upgrade, custom kitchen/wardrobe woodwork, flooring aur concealed plumbing/electrical modernization complete supervision ke saath karta hai."
                    : "Our renovation team handles structural modifications, exterior elevation modernization, custom cabinetry and millwork, kitchen and bath remodeling, and concealed plumbing/electrical upgrades across Punjab.";
            actions.add(new AiActionDto(
                    AiActionType.NAVIGATE_PAGE,
                    "Explore Renovation Services",
                    null,
                    "/services",
                    null,
                    null
            ));
            return new StructuredAiOutput(
                    reply,
                    "RENOVATION",
                    truncate(userMessage, 160),
                    romanUrdu
                            ? List.of("Site visit / callback schedule karein")
                            : List.of("Request a free renovation site callback"),
                    actions
            );
        }

        if (containsAny(lower, List.of("3d", "design", "architect", "naksha", "naqsha", "map", "floor plan", "approval", "cda", "rda", "dha", "bahria", "tma"))) {
            String reply = romanUrdu
                    ? "Hum complete architectural floor plans, photorealistic 3D exterior/interior views, structural working drawings, itemized BOQ schedules, aur CDA, RDA, DHA, Bahria Town aur TMA approval drawings tayyar karte hain."
                    : "We provide full architectural floor plans, photorealistic 3D exterior and interior visualizations, structural working drawings, itemized BOQ schedules, and submission drawings for CDA, RDA, DHA, Bahria Town, and TMA authorities.";
            actions.add(new AiActionDto(
                    AiActionType.NAVIGATE_PAGE,
                    "Review Design Deliverables",
                    null,
                    "/services",
                    null,
                    null
            ));
            return new StructuredAiOutput(
                    reply,
                    "DESIGN_APPROVALS",
                    truncate(userMessage, 160),
                    romanUrdu
                            ? List.of("Completed projects dikhayein", "Architect se callback book karein")
                            : List.of("View built projects", "Book a free design callback"),
                    actions
            );
        }

        if (containsAny(lower, List.of("vision", "mission", "goal", "company", "about", "team", "ceo", "director", "founder", "leadership", "staff", "architects", "who runs", "who leads"))) {
            List<TeamMember> team = teamRepository.findAll().stream()
                    .filter(TeamMember::isPublished)
                    .sorted(Comparator.comparingInt(TeamMember::getDisplayOrder))
                    .limit(4)
                    .toList();
            StringBuilder reply = new StringBuilder(romanUrdu
                    ? "KHI Tameraat (PVT) LTD (est. 2010) ka maqsad zimmedar construction aur transparency ke zariye behtar Pakistan banana hai — jo aane wali naslon ke liye ek behtar misaal bane."
                    : "**Our Vision:** To shape a better Pakistan through thoughtful development, responsible construction, and spaces that inspire future generations.\n**Our Mission:** To bring transparency, innovation, technical excellence, and accessibility to modern construction while creating lasting value.\n**Our Goal:** To create more than structures — building opportunities, strengthening communities, and leaving a proud legacy.");
            if (!team.isEmpty()) {
                reply.append(romanUrdu ? "\n\nHamari leadership:\n" : "\n\nPractice Leadership:\n");
                for (TeamMember m : team) {
                    reply.append("• **").append(m.getName()).append("** — ").append(m.getRoleTitle()).append("\n");
                }
            }
            actions.add(new AiActionDto(
                    AiActionType.NAVIGATE_PAGE,
                    "About KHI Tameraat",
                    null,
                    "/about",
                    null,
                    null
            ));
            return new StructuredAiOutput(
                    reply.toString().trim(),
                    "COMPANY_OVERVIEW",
                    truncate(userMessage, 160),
                    List.of("Explore completed projects"),
                    actions
            );
        }

        if (containsAny(lower, List.of("overseas", "abroad", "dubai", "uk", "saudi", "usa", "canada", "expat", "bahar"))) {
            String reply = romanUrdu
                    ? "Overseas Pakistani clients ke liye hum weekly site photos aur videos, resident engineer ke saath WhatsApp updates, aur stage-by-stage transparent BOQ billing provide karte hain."
                    : "For overseas clients, we provide weekly photo and video progress reports, scheduled WhatsApp briefings with your resident engineer, itemized BOQ documentation, and milestone-based billing.";
            actions.add(new AiActionDto(
                    AiActionType.CALLBACK_FORM,
                    "Book an Overseas Consultation",
                    null,
                    "/consultation",
                    "Home Build",
                    null
            ));
            return new StructuredAiOutput(
                    reply,
                    "OVERSEAS_PROCESS",
                    truncate(userMessage, 160),
                    List.of(),
                    actions
            );
        }

        if (containsAny(lower, List.of("office", "address", "satellite", "location", "where", "kahan", "timing", "hours", "open", "punjab", "cities", "city"))) {
            String reply = romanUrdu
                    ? "Humara head office **Office # 431, Block D, Satellite Town, Rawalpindi** mein hai (Monday–Saturday, 9:00 AM – 6:00 PM). Hum Rawalpindi, Islamabad, Lahore, Faisalabad, Multan aur poore Punjab ke 230+ shehron mein kaam karte hain."
                    : "Our head office is at **Office # 431, Block D, Satellite Town, Rawalpindi** (Monday–Saturday, 9:00 AM – 6:00 PM PKT). Our engineering teams execute residential, commercial, and renovation builds across 230+ cities in Punjab plus Islamabad.";
            actions.add(new AiActionDto(
                    AiActionType.NAVIGATE_PAGE,
                    "Office Location & Map",
                    null,
                    "/contact",
                    null,
                    null
            ));
            return new StructuredAiOutput(
                    reply,
                    "OFFICE_COVERAGE",
                    truncate(userMessage, 160),
                    List.of("View projects across Punjab"),
                    actions
            );
        }

        String matchedSnippet = findRelevantTrainingSnippet(settings.getTrainingData(), userMessage);
        if (matchedSnippet != null) {
            return new StructuredAiOutput(
                    matchedSnippet,
                    "TRAINING_FAQ",
                    truncate(userMessage, 160),
                    romanUrdu
                            ? List.of("Grey Structure kaise hoti hai?", "Free engineer callback book karein")
                            : List.of("How does Grey Structure work?", "Book a free engineer callback"),
                    actions
            );
        }

        if (containsAny(lower, List.of("assalam", "salam", "hello", "hi ", "hey", "aoa")) || lower.equals("hi")) {
            String reply = romanUrdu
                    ? "Wa-Alaikum-Assalam! Main KHI Tameraat ka advisor hoon. Aap ghar ya plaza construction, Grey Structure vs Turnkey, renovation, 3D architecture, ya apne plot ke liye free engineer guidance ke baare mein kuch bhi pooch sakte hain."
                    : "Assalam-o-Alaikum! Welcome to KHI Tameraat. Feel free to ask about Grey Structure vs Turnkey construction, renovations, 3D architectural design, delivered projects, or booking a free conversation with our civil engineers.";
            return new StructuredAiOutput(
                    reply,
                    "GREETING",
                    truncate(userMessage, 120),
                    romanUrdu
                            ? List.of("10 Marla ghar banana hai Rawalpindi mein", "Completed projects dikhayein")
                            : List.of("How does Grey Structure work?", "Show completed projects"),
                    actions
            );
        }

        String reply = romanUrdu
                ? "KHI Tameraat poore Punjab aur Islamabad mein residential aur commercial construction, renovation, aur 3D architectural design provide karta hai. Agar aap apna plot size, city aur project type share karein to main aapko behtar guide kar sakta hoon."
                : "KHI Tameraat specializes in residential and commercial construction, renovation, and 3D architectural design across Punjab and Islamabad. Share your city, plot size, or what stage you are planning — or pick one of the common topics below.";
        return new StructuredAiOutput(
                reply,
                "GENERAL_INFO",
                truncate(userMessage, 160),
                romanUrdu
                        ? List.of("Grey Structure vs Turnkey?", "3D design aur approvals?", "Engineer se callback book karein")
                        : List.of("How does Grey Structure work?", "Do you handle 3D design & approvals?", "Talk to a real engineer"),
                actions
        );
    }

    private String findRelevantTrainingSnippet(String trainingData, String userMessage) {
        if (trainingData == null || trainingData.isBlank()) return null;
        Set<String> queryTokens = extractMeaningfulTokens(userMessage);
        if (queryTokens.isEmpty()) return null;

        String[] blocks = trainingData.split("\\r?\\n\\r?\\n+");
        String bestBlock = null;
        int bestScore = 0;

        for (String rawBlock : blocks) {
            String block = rawBlock.trim();
            if (block.length() < 20 || block.startsWith("===")) continue;
            String blockLower = block.toLowerCase(Locale.ROOT);
            int hits = 0;
            for (String token : queryTokens) {
                if (blockLower.contains(token)) {
                    hits++;
                }
            }
            if (hits > bestScore && (hits >= 2 || queryTokens.size() == 1 && hits == 1)) {
                bestScore = hits;
                bestBlock = block;
            }
        }

        if (bestBlock == null) return null;
        return truncate(bestBlock, 520);
    }

    private static Set<String> extractMeaningfulTokens(String text) {
        Set<String> stopWords = Set.of(
                "what", "where", "when", "which", "that", "this", "with", "from", "your", "about",
                "does", "have", "they", "them", "will", "would", "could", "should", "tell", "please",
                "kya", "hai", "hain", "mein", "aur", "kaise", "karna", "hota", "hoti"
        );
        Set<String> tokens = new LinkedHashSet<>();
        for (String raw : text.toLowerCase(Locale.ROOT).split("[^a-z0-9]+")) {
            if (raw.length() >= 4 && !stopWords.contains(raw)) {
                tokens.add(raw);
            }
        }
        return tokens;
    }

    private AiAssistantSettings getOrSeedDefaultSettingsReadOnly() {
        return settingsRepository.findById(SETTINGS_SINGLETON_ID)
                .orElseGet(this::buildDefaultSettings);
    }

    private AiAssistantSettings getOrCreateSettingsEntity() {
        return settingsRepository.findById(SETTINGS_SINGLETON_ID)
                .orElseGet(() -> settingsRepository.save(buildDefaultSettings()));
    }

    private AiAssistantSettings buildDefaultSettings() {
        AiAssistantSettings defaults = new AiAssistantSettings();
        defaults.setId(SETTINGS_SINGLETON_ID);
        defaults.setEnabled(true);
        defaults.setAssistantName("KHI Engineering Advisor");
        defaults.setWelcomeMessage(
                "Assalam-o-Alaikum! I am KHI Tameraat's Civil Engineering & Architecture Assistant. Ask me about grey structure, turnkey builds, renovation, or 3D design across Punjab — in English or Roman Urdu."
        );
        defaults.setSystemInstructions(
                "You represent KHI Tameraat (PVT) LTD, headquartered in Satellite Town, Rawalpindi and serving Punjab and Islamabad. Respond concisely in the visitor's language (English or Roman Urdu). Never quote rupee/price figures; always route pricing or human support questions cleanly to CALLBACK_FORM and WHATSAPP_SUPPORT."
        );
        defaults.setTrainingData(
                "KHI Tameraat (PVT) LTD — Established 2010, Office # 431 Block D Satellite Town Rawalpindi. Direct Phone & WhatsApp: +92 312 1955286 and +92 311 1144888. Email: info@khitameraat.com."
        );
        defaults.setStarterPromptsJson(
                "[\"How do you handle Grey Structure vs Turnkey builds?\",\"10 Marla ghar banana hai Rawalpindi mein\",\"Show me completed residential projects\",\"I want to talk to a real engineer on WhatsApp\"]"
        );
        defaults.setModelName(openAiChatClient.getDefaultModel());
        defaults.setTemperature(0.3);
        return defaults;
    }

    private AiSettingsDto toSettingsDto(AiAssistantSettings settings) {
        return new AiSettingsDto(
                settings.isEnabled(),
                openAiChatClient.isConfigured(),
                openAiChatClient.getDefaultModel(),
                settings.getAssistantName(),
                settings.getWelcomeMessage(),
                settings.getSystemInstructions(),
                settings.getTrainingData(),
                parseStringList(settings.getStarterPromptsJson()),
                settings.getModelName(),
                settings.getTemperature(),
                settings.getUpdatedAt()
        );
    }

    private AiChatSession resolveOrCreateSession(String rawSessionId, String clientIp, String currentPage) {
        if (rawSessionId != null && !rawSessionId.isBlank()) {
            Optional<AiChatSession> existing = sessionRepository.findBySessionUuid(rawSessionId.trim());
            if (existing.isPresent()) {
                return existing.get();
            }
        }
        AiChatSession created = new AiChatSession();
        created.setSessionUuid(UUID.randomUUID().toString());
        created.setVisitorHash(computeVisitorHash(clientIp));
        created.setLastPagePath(currentPage);
        created.setMessageCount(0);
        return sessionRepository.save(created);
    }

    private void checkChatRateLimit(String clientIp) {
        String key = (clientIp == null || clientIp.isBlank()) ? "unknown" : clientIp.trim();
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(rateLimitWindowSeconds);

        Deque<Instant> window = chatRateWindows.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (window) {
            while (!window.isEmpty() && window.peekFirst().isBefore(cutoff)) {
                window.pollFirst();
            }
            if (window.size() >= rateLimitMaxRequests) {
                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Chat message limit reached. Please contact our engineers directly on WhatsApp (+92 312 1955286)."
                );
            }
            window.addLast(now);
        }
    }

    private static void addActionIfRoom(List<AiActionDto> list, Set<String> seenKeys, AiActionDto action) {
        if (list.size() >= MAX_ACTIONS_PER_REPLY) return;
        String key = action.type() + ":" + (action.target() != null ? action.target() : "");
        if (seenKeys.add(key)) {
            list.add(action);
        }
    }

    private static boolean containsAny(String lowerText, List<String> keywords) {
        for (String kw : keywords) {
            if (lowerText.contains(kw)) {
                return true;
            }
        }
        return false;
    }

    private static boolean containsCurrencyOrRate(String text) {
        if (text == null || text.isBlank()) return false;
        Matcher matcher = CURRENCY_PATTERN.matcher(text);
        return matcher.find();
    }

    private static boolean looksRomanUrdu(String lowerText) {
        return containsAny(lowerText, List.of(
                "hai", "hain", "mein", "karna", "banana", "kitna", "kitne",
                "chahiye", "rabta", "baat", "aap", "mera", "ghar", "kharcha", "kaise", "kya"
        ));
    }

    private static String inferScope(String lowerText) {
        if (lowerText.contains("grey") || lowerText.contains("gray")) return "Grey Structure";
        if (lowerText.contains("renovat") || lowerText.contains("remodel")) return "Renovation";
        if (lowerText.contains("commercial") || lowerText.contains("plaza") || lowerText.contains("office")) {
            return "Commercial";
        }
        return "Home Build";
    }

    private static String normalizeScopeOption(String raw, String fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        String lower = raw.trim().toLowerCase(Locale.ROOT);
        if (lower.contains("grey") || lower.contains("gray")) return "Grey Structure";
        if (lower.contains("commercial")) return "Commercial";
        if (lower.contains("renovat")) return "Renovation";
        if (lower.contains("home")) return "Home Build";
        return fallback;
    }

    private static String normalizeCallTarget(String raw) {
        if (raw != null && raw.contains("3111144888")) {
            return "+923111144888";
        }
        return "+923121955286";
    }

    private static String sanitizeSiteRoute(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String cleaned = raw.trim();
        if (!cleaned.startsWith("/")) return null;
        for (String prefix : ALLOWED_NAV_PREFIXES) {
            if (prefix.equals("/") && cleaned.equals("/")) return "/";
            if (!prefix.equals("/") && (cleaned.equals(prefix) || cleaned.startsWith(prefix + "/"))) {
                return cleaned;
            }
        }
        return null;
    }

    private static String sanitizePagePath(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String cleaned = raw.trim();
        if (cleaned.length() > 255) cleaned = cleaned.substring(0, 255);
        return cleaned;
    }

    private static String buildWhatsAppPrefill(String userMessage) {
        String note = truncate(userMessage.replaceAll("\\s+", " ").trim(), 180);
        return "Assalam-o-Alaikum KHI Tameraat, I was checking on your website and would like engineering guidance regarding: " + note;
    }

    private static String truncate(String text, int maxLen) {
        if (text == null) return "";
        String clean = text.trim();
        return clean.length() <= maxLen ? clean : clean.substring(0, maxLen - 3) + "...";
    }

    private String computeVisitorHash(String clientIp) {
        String raw = (clientIp != null ? clientIp : "") + "|" + hashSalt;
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

    private String toJsonQuietly(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException ex) {
            return "[]";
        }
    }

    private List<String> parseStringList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return List.of();
        }
    }

    private List<AiActionDto> parseActionsList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return List.of();
        }
    }
}
