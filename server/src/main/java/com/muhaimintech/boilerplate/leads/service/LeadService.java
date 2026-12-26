package com.muhaimintech.boilerplate.leads.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadRequestDto;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadResponseDto;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadSubmissionResponseDto;
import com.muhaimintech.boilerplate.leads.model.LeadInquiry;
import com.muhaimintech.boilerplate.leads.model.LeadStatus;
import com.muhaimintech.boilerplate.leads.repository.LeadInquiryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LeadService {

    private final LeadInquiryRepository leadRepository;
    private final LeadRateLimiter rateLimiter;
    private final TurnstileVerifier turnstileVerifier;
    private final LeadNotificationService notificationService;

    public LeadService(
            LeadInquiryRepository leadRepository,
            LeadRateLimiter rateLimiter,
            TurnstileVerifier turnstileVerifier,
            LeadNotificationService notificationService
    ) {
        this.leadRepository = leadRepository;
        this.rateLimiter = rateLimiter;
        this.turnstileVerifier = turnstileVerifier;
        this.notificationService = notificationService;
    }

    @Transactional
    public LeadSubmissionResponseDto submitLead(LeadRequestDto request, String clientIp) {
        rateLimiter.checkAllowed(clientIp);
        turnstileVerifier.verify(request.turnstileToken(), clientIp);

        LeadInquiry lead = new LeadInquiry();
        lead.setName(request.name().trim());
        lead.setEmail(request.email().trim());
        lead.setPhone(trimOrNull(request.phone()));
        lead.setServiceType(trimOrNull(request.serviceType()));
        lead.setLocation(trimOrNull(request.location()));
        lead.setMessage(request.message().trim());
        lead.setStatus(LeadStatus.NEW);
        lead.setSourceIp(clientIp != null && clientIp.length() > 64 ? clientIp.substring(0, 64) : clientIp);

        LeadInquiry saved = leadRepository.save(lead);
        notificationService.sendNewLeadNotification(saved);
        return new LeadSubmissionResponseDto(saved.getId(), "Thank you. Your email inquiry has been received by our studio desk.");
    }

    @Transactional(readOnly = true)
    public PagedResponse<LeadResponseDto> listLeads(String status, Pageable pageable) {
        Page<LeadInquiry> page = (status != null && !status.isBlank())
                ? leadRepository.findAllByStatus(LeadStatus.fromValue(status), pageable)
                : leadRepository.findAll(pageable);
        return PagedResponse.from(page.map(LeadResponseDto::from));
    }

    @Transactional
    public LeadResponseDto updateStatus(Long id, String status) {
        LeadInquiry lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead inquiry not found."));
        lead.setStatus(LeadStatus.fromValue(status));
        return LeadResponseDto.from(leadRepository.save(lead));
    }

    @Transactional
    public void deleteLead(Long id) {
        if (!leadRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead inquiry not found.");
        }
        leadRepository.deleteById(id);
    }

    private String trimOrNull(String value) {
        return (value != null && !value.isBlank()) ? value.trim() : null;
    }
}
