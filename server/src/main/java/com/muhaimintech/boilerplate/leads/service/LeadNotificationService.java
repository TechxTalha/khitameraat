package com.muhaimintech.boilerplate.leads.service;

import com.muhaimintech.boilerplate.leads.model.LeadChannel;
import com.muhaimintech.boilerplate.leads.model.LeadInquiry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
public class LeadNotificationService {

    private static final Logger log = LoggerFactory.getLogger(LeadNotificationService.class);
    private static final String DEFAULT_SITE_BASE_URL = "https://www.khitameraat.com";
    private static final DateTimeFormatter PKT_DATE_FORMAT = DateTimeFormatter
            .ofPattern("dd MMM yyyy, hh:mm a 'PKT'", Locale.ENGLISH)
            .withZone(ZoneId.of("Asia/Karachi"));

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean mailEnabled;
    private final String mailFrom;
    private final String mailTo;
    private final String siteBaseUrl;

    public LeadNotificationService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.mail.enabled:false}") boolean mailEnabled,
            @Value("${app.mail.from:noreply@khitameraat.com}") String mailFrom,
            @Value("${app.mail.to:info@khitameraat.com}") String mailTo,
            @Value("${app.site.base-url:" + DEFAULT_SITE_BASE_URL + "}") String siteBaseUrl
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailEnabled = mailEnabled;
        this.mailFrom = mailFrom;
        this.mailTo = mailTo;
        this.siteBaseUrl = normalizeBaseUrl(siteBaseUrl);
    }

    @Async
    public void sendNewLeadNotification(LeadInquiry lead) {
        if (!mailEnabled) {
            String contactChannel = lead.getPhone() != null ? lead.getPhone() : lead.getEmail();
            log.info("Lead #{} received from {} ({}) [email notification disabled]",
                    lead.getId(), lead.getName(), contactChannel);
            return;
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.warn("app.mail.enabled is true but JavaMailSender is not configured.");
            return;
        }

        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(mailFrom);
            msg.setTo(mailTo);
            if (lead.getEmail() != null && !lead.getEmail().isBlank()) {
                msg.setReplyTo(lead.getEmail());
            }

            LeadChannel channel = lead.getChannel() != null ? lead.getChannel() : LeadChannel.CONTACT_EMAIL;
            boolean isConsultation = channel == LeadChannel.CONSULTATION_POPUP;

            String subjectRef = lead.getId() != null ? " #" + lead.getId() : "";
            String subjectPrefix = isConsultation
                    ? "New Free Consultation Request"
                    : "New KHI Tameraat Email Inquiry";
            String subjectLocation = (lead.getLocation() != null && !lead.getLocation().isBlank())
                    ? " (" + lead.getLocation() + ")"
                    : "";
            msg.setSubject(subjectPrefix + subjectRef + " — " + lead.getName() + subjectLocation);

            String siteDisplayHost = siteBaseUrl.replaceFirst("^https?://", "");
            String adminLeadsUrl = siteBaseUrl + "/admin?tab=leads&channel=" + channel.name();
            Instant submittedAt = lead.getCreatedAt() != null ? lead.getCreatedAt() : Instant.now();
            String sourceLabel = isConsultation
                    ? "Home Free Consultation Popup (Callback)"
                    : "Contact Page Email Inquiry";

            msg.setText("""
                    A new %s has been submitted on %s (Ref #%s).

                    Client Details
                    --------------
                    Channel         : %s
                    Name            : %s
                    Phone / WhatsApp: %s
                    Email           : %s
                    City / Location : %s
                    Inquiry Scope   : %s
                    Submitted At    : %s

                    Client Message
                    --------------
                    %s

                    Action Required
                    ---------------
                    Please visit the KHI Tameraat Admin Portal to review this inquiry and reply directly:
                    %s
                    """.formatted(
                    isConsultation ? "Free Consultation callback request" : "email inquiry",
                    siteDisplayHost,
                    lead.getId() != null ? lead.getId() : "-",
                    sourceLabel,
                    lead.getName(),
                    lead.getPhone() != null ? lead.getPhone() : "Not provided (Email inquiry)",
                    lead.getEmail() != null ? lead.getEmail() : "Not provided (Callback request)",
                    lead.getLocation() != null ? lead.getLocation() : "Not specified",
                    lead.getServiceType() != null ? lead.getServiceType() : "Not specified",
                    PKT_DATE_FORMAT.format(submittedAt),
                    lead.getMessage() != null ? lead.getMessage() : "Requested free engineering callback guidance.",
                    adminLeadsUrl
            ));

            mailSender.send(msg);
            log.info("Notification email sent for lead #{} to {}", lead.getId(), mailTo);
        } catch (Exception ex) {
            log.error("Failed to send notification email for lead #{}: {}", lead.getId(), ex.getMessage());
        }
    }

    private String normalizeBaseUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            return DEFAULT_SITE_BASE_URL;
        }
        String trimmed = rawUrl.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed.isEmpty() ? DEFAULT_SITE_BASE_URL : trimmed;
    }
}
