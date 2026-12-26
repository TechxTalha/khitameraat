package com.muhaimintech.boilerplate.leads.service;

import com.muhaimintech.boilerplate.ai.model.AiChatSession;
import com.muhaimintech.boilerplate.ai.repository.AiChatSessionRepository;
import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadRequestDto;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadResponseDto;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadSubmissionResponseDto;
import com.muhaimintech.boilerplate.leads.model.LeadChannel;
import com.muhaimintech.boilerplate.leads.model.LeadInquiry;
import com.muhaimintech.boilerplate.leads.model.LeadStatus;
import com.muhaimintech.boilerplate.leads.repository.LeadInquiryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class LeadService {

    private static final DateTimeFormatter CSV_PKT_FORMAT = DateTimeFormatter
            .ofPattern("yyyy-MM-dd HH:mm", Locale.ENGLISH)
            .withZone(ZoneId.of("Asia/Karachi"));

    private static final Pattern PAKISTAN_MOBILE_PATTERN =
            Pattern.compile("^3(?:[0-4]\\d|55|64|7\\d)\\d{7}$");
    private static final Pattern REPEATED_SUBSCRIBER_PATTERN =
            Pattern.compile("^(\\d)\\1{6}$");

    private final LeadInquiryRepository leadRepository;
    private final LeadRateLimiter rateLimiter;
    private final TurnstileVerifier turnstileVerifier;
    private final LeadNotificationService notificationService;
    private final PunjabCityCatalog punjabCityCatalog;
    private final AiChatSessionRepository aiChatSessionRepository;

    public LeadService(
            LeadInquiryRepository leadRepository,
            LeadRateLimiter rateLimiter,
            TurnstileVerifier turnstileVerifier,
            LeadNotificationService notificationService,
            PunjabCityCatalog punjabCityCatalog,
            AiChatSessionRepository aiChatSessionRepository
    ) {
        this.leadRepository = leadRepository;
        this.rateLimiter = rateLimiter;
        this.turnstileVerifier = turnstileVerifier;
        this.notificationService = notificationService;
        this.punjabCityCatalog = punjabCityCatalog;
        this.aiChatSessionRepository = aiChatSessionRepository;
    }

    @Transactional
    public LeadSubmissionResponseDto submitLead(LeadRequestDto request, String clientIp) {
        rateLimiter.checkAllowed(clientIp);
        turnstileVerifier.verify(request.turnstileToken(), clientIp);

        String cleanEmail = trimOrNull(request.email());
        String cleanPhone = trimOrNull(request.phone());
        if (cleanPhone != null) {
            cleanPhone = normalizeAndValidatePakistanPhone(cleanPhone);
        }
        if (cleanEmail == null && cleanPhone == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please provide a phone/WhatsApp number or an email address."
            );
        }

        LeadChannel resolvedChannel = (request.channel() != null && !request.channel().isBlank())
                ? LeadChannel.fromValue(request.channel())
                : (cleanPhone != null && cleanEmail == null
                        ? LeadChannel.CONSULTATION_POPUP
                        : LeadChannel.CONTACT_EMAIL);

        String resolvedLocation = trimOrNull(request.location());
        if (resolvedChannel == LeadChannel.CONSULTATION_POPUP) {
            resolvedLocation = punjabCityCatalog.resolveCanonical(resolvedLocation)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Please select a valid city in Punjab from the dropdown list."
                    ));
        }

        AiChatSession linkedChatSession = null;
        if (request.chatSessionId() != null && !request.chatSessionId().isBlank()) {
            linkedChatSession = aiChatSessionRepository
                    .findBySessionUuid(request.chatSessionId().trim())
                    .orElse(null);
        }

        String resolvedMessage = trimOrNull(request.message());
        if (resolvedMessage == null && linkedChatSession != null
                && linkedChatSession.getSummary() != null && !linkedChatSession.getSummary().isBlank()) {
            resolvedMessage = "AI Advisor Context: " + linkedChatSession.getSummary();
        }

        LeadInquiry lead = new LeadInquiry();
        lead.setName(request.name().trim());
        lead.setEmail(cleanEmail);
        lead.setPhone(cleanPhone);
        lead.setServiceType(trimOrNull(request.serviceType()));
        lead.setLocation(resolvedLocation);
        lead.setMessage(resolvedMessage);
        lead.setChannel(resolvedChannel);
        lead.setStatus(LeadStatus.NEW);
        lead.setSourceIp(clientIp != null && clientIp.length() > 64 ? clientIp.substring(0, 64) : clientIp);

        LeadInquiry saved = leadRepository.save(lead);
        if (linkedChatSession != null) {
            linkedChatSession.setLeadId(saved.getId());
            aiChatSessionRepository.save(linkedChatSession);
        }
        notificationService.sendNewLeadNotification(saved);
        return new LeadSubmissionResponseDto(saved.getId(), "Thank you. Our engineers have received your request and will contact you shortly.");
    }

    @Transactional(readOnly = true)
    public PagedResponse<LeadResponseDto> listLeads(String channel, String status, Pageable pageable) {
        boolean hasChannel = channel != null && !channel.isBlank();
        boolean hasStatus = status != null && !status.isBlank();

        Page<LeadInquiry> page;
        if (hasChannel && hasStatus) {
            page = leadRepository.findAllByChannelAndStatus(
                    LeadChannel.fromValue(channel),
                    LeadStatus.fromValue(status),
                    pageable
            );
        } else if (hasChannel) {
            page = leadRepository.findAllByChannel(LeadChannel.fromValue(channel), pageable);
        } else if (hasStatus) {
            page = leadRepository.findAllByStatus(LeadStatus.fromValue(status), pageable);
        } else {
            page = leadRepository.findAll(pageable);
        }
        return PagedResponse.from(page.map(LeadResponseDto::from));
    }

    @Transactional
    public LeadResponseDto updateStatus(Long id, String status, String adminComment) {
        LeadInquiry lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead inquiry not found."));
        lead.setStatus(LeadStatus.fromValue(status));
        if (adminComment != null) {
            lead.setAdminComment(trimOrNull(adminComment));
        }
        return LeadResponseDto.from(leadRepository.save(lead));
    }

    @Transactional(readOnly = true)
    public byte[] exportLeadsCsv(String channel, String status) {
        LeadChannel resolvedChannel = (channel != null && !channel.isBlank())
                ? LeadChannel.fromValue(channel)
                : LeadChannel.CONSULTATION_POPUP;
        LeadStatus resolvedStatus = (status != null && !status.isBlank())
                ? LeadStatus.fromValue(status)
                : LeadStatus.VERIFIED;

        List<LeadInquiry> leads = leadRepository.findAllByChannelAndStatusOrderByCreatedAtDesc(
                resolvedChannel,
                resolvedStatus
        );

        StringBuilder csv = new StringBuilder();
        csv.append('\uFEFF');
        csv.append("ID,Name,Phone / WhatsApp,City,Project Scope,Status,Verification Comment / Response,Submitted At (PKT),Updated At (PKT)\r\n");

        for (LeadInquiry lead : leads) {
            csv.append(escapeCsvCell(lead.getId() != null ? String.valueOf(lead.getId()) : "", true)).append(',')
                    .append(escapeCsvCell(lead.getName(), true)).append(',')
                    .append(escapeCsvCell(lead.getPhone(), false)).append(',')
                    .append(escapeCsvCell(lead.getLocation(), true)).append(',')
                    .append(escapeCsvCell(lead.getServiceType(), true)).append(',')
                    .append(escapeCsvCell(lead.getStatus() != null ? lead.getStatus().name() : "", true)).append(',')
                    .append(escapeCsvCell(lead.getAdminComment(), true)).append(',')
                    .append(escapeCsvCell(formatCsvInstant(lead.getCreatedAt()), true)).append(',')
                    .append(escapeCsvCell(formatCsvInstant(lead.getUpdatedAt()), true)).append("\r\n");
        }
        return csv.toString().getBytes(StandardCharsets.UTF_8);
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

    private String formatCsvInstant(Instant instant) {
        return instant != null ? CSV_PKT_FORMAT.format(instant) : "";
    }

    private String escapeCsvCell(String rawValue, boolean neutralizeFormula) {
        if (rawValue == null) {
            return "\"\"";
        }
        String value = rawValue;
        if (neutralizeFormula && !value.isEmpty()) {
            char first = value.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                value = "'" + value;
            }
        }
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }

    private String normalizeAndValidatePakistanPhone(String rawPhone) {
        String digits = rawPhone.replaceAll("\\D", "");
        String trimmed = rawPhone.trim();

        if (trimmed.startsWith("+92") && digits.startsWith("92")) {
            digits = digits.substring(2);
        } else if (digits.startsWith("0092") && digits.length() > 4) {
            digits = digits.substring(4);
        } else if ((digits.startsWith("923") || digits.startsWith("9203")) && digits.length() >= 11) {
            digits = digits.substring(2);
        }

        if (digits.startsWith("0")) {
            digits = digits.substring(1);
        }

        if (!PAKISTAN_MOBILE_PATTERN.matcher(digits).matches()
                || REPEATED_SUBSCRIBER_PATTERN.matcher(digits.substring(3)).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid Pakistani mobile number starting with +92, 03XX, or 3XX."
            );
        }

        return "+92 " + digits.substring(0, 3) + " " + digits.substring(3);
    }
}
