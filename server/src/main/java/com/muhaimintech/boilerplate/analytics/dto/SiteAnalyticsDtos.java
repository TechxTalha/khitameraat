package com.muhaimintech.boilerplate.analytics.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class SiteAnalyticsDtos {

    private SiteAnalyticsDtos() {
    }

    public record TrackEventRequestDto(
            @NotBlank(message = "Event type is required.")
            @Size(max = 40)
            String eventType,

            @NotBlank(message = "Path is required.")
            @Size(max = 255)
            String path,

            @Size(max = 160)
            String targetLabel,

            @Size(max = 120)
            String referrerHost,

            @Size(max = 80)
            String utmSource
    ) {
    }

    public record DailyTrafficPointDto(
            String isoDate,
            String dateLabel,
            long pageViews,
            long uniqueVisitors,
            long engagementClicks,
            long leadsCount
    ) {
    }

    public record RankedMetricDto(
            String label,
            String secondary,
            long count,
            long uniqueCount
    ) {
    }

    public record DeviceShareDto(
            String device,
            long count,
            int percent
    ) {
    }

    public record TrafficMetricsDto(
            long totalPageViews,
            long uniqueVisitors,
            long todayPageViews,
            long todayUniqueVisitors,
            long whatsappClicks,
            long whatsappMenuOpens,
            long callClicks,
            long emailClicks,
            long popupShownCount,
            long popupSubmittedCount,
            long popupDismissedCount,
            int popupConversionRatePercent,
            long aiChatOpens,
            long aiChatMessages,
            long aiChatLeads
    ) {
    }

    public record LeadPipelineSummaryDto(
            long totalConsultations,
            long newConsultations,
            long contactedConsultations,
            long verifiedConsultations,
            long totalEmailInquiries,
            long newEmailInquiries
    ) {
    }

    public record CmsInventoryDto(
            long publishedProjects,
            long totalProjects,
            long publishedTeamMembers,
            long featuredTestimonials,
            long totalMediaAssets,
            long unusedMediaAssets,
            double mediaStorageMb
    ) {
    }

    public record AnalyticsOverviewDto(
            int rangeDays,
            TrafficMetricsDto traffic,
            LeadPipelineSummaryDto leads,
            CmsInventoryDto inventory,
            List<DailyTrafficPointDto> dailySeries,
            List<DeviceShareDto> deviceBreakdown,
            List<RankedMetricDto> topPages,
            List<RankedMetricDto> topProjects,
            List<RankedMetricDto> topSources,
            List<RankedMetricDto> engagementTargets,
            List<RankedMetricDto> topCities,
            List<RankedMetricDto> topScopes
    ) {
    }
}
