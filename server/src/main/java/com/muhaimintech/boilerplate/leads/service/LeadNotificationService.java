package com.muhaimintech.boilerplate.leads.service;

import com.muhaimintech.boilerplate.leads.model.LeadInquiry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class LeadNotificationService {

    private static final Logger log = LoggerFactory.getLogger(LeadNotificationService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean mailEnabled;
    private final String mailFrom;
    private final String mailTo;

    public LeadNotificationService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.mail.enabled:false}") boolean mailEnabled,
            @Value("${app.mail.from:noreply@khitameraat.com}") String mailFrom,
            @Value("${app.mail.to:info@khitameraat.com}") String mailTo
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailEnabled = mailEnabled;
        this.mailFrom = mailFrom;
        this.mailTo = mailTo;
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
            msg.setReplyTo(lead.getEmail());
            msg.setSubject("New KHI Tameraat Inquiry #" + lead.getId() + " — " + lead.getName());
            msg.setText("""
                    New email inquiry submitted on khitameraat.com

                    Name: %s
                    Email: %s
                    Phone / WhatsApp: %s
                    Topic: %s
                    City / Context: %s

                    Message:
                    %s
                    """.formatted(
                    lead.getName(),
                    lead.getEmail(),
                    lead.getPhone() != null ? lead.getPhone() : "Not provided (Email inquiry)",
                    lead.getServiceType() != null ? lead.getServiceType() : "Not specified",
                    lead.getLocation() != null ? lead.getLocation() : "Not specified",
                    lead.getMessage()
            ));
            mailSender.send(msg);
        } catch (Exception ex) {
            log.error("Failed to send notification email for lead #{}: {}", lead.getId(), ex.getMessage());
        }
    }
}
