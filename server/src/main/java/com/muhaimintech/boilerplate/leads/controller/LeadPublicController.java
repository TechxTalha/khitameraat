package com.muhaimintech.boilerplate.leads.controller;

import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadRequestDto;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadSubmissionResponseDto;
import com.muhaimintech.boilerplate.leads.service.LeadService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/leads")
public class LeadPublicController {

    private final LeadService leadService;

    public LeadPublicController(LeadService leadService) {
        this.leadService = leadService;
    }

    @PostMapping
    public ResponseEntity<LeadSubmissionResponseDto> submitLead(
            @Valid @RequestBody LeadRequestDto request,
            HttpServletRequest httpRequest
    ) {
        String clientIp = extractClientIp(httpRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(leadService.submitLead(request, clientIp));
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
