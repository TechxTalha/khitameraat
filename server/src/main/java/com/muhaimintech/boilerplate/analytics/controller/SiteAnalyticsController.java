package com.muhaimintech.boilerplate.analytics.controller;

import com.muhaimintech.boilerplate.analytics.dto.SiteAnalyticsDtos.AnalyticsOverviewDto;
import com.muhaimintech.boilerplate.analytics.dto.SiteAnalyticsDtos.TrackEventRequestDto;
import com.muhaimintech.boilerplate.analytics.service.SiteAnalyticsService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
public class SiteAnalyticsController {

    private final SiteAnalyticsService analyticsService;

    public SiteAnalyticsController(SiteAnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @PostMapping("/api/v1/events")
    public ResponseEntity<Void> trackEvent(
            @Valid @RequestBody TrackEventRequestDto request,
            HttpServletRequest httpRequest
    ) {
        String clientIp = extractClientIp(httpRequest);
        String userAgent = httpRequest.getHeader("User-Agent");
        analyticsService.recordEvent(request, clientIp, userAgent);
        return ResponseEntity.accepted().build();
    }

    @GetMapping("/api/v1/admin/analytics/overview")
    @PreAuthorize("hasPermission('RBAC', 'LEAD_READ') or hasPermission('RBAC', 'LEAD_MANAGE')")
    public ResponseEntity<AnalyticsOverviewDto> getOverview(
            @RequestParam(defaultValue = "30") int days
    ) {
        return ResponseEntity.ok(analyticsService.getOverview(days));
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
