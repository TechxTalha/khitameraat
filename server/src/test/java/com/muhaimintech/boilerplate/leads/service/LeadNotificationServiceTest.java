package com.muhaimintech.boilerplate.leads.service;

import com.muhaimintech.boilerplate.leads.model.LeadChannel;
import com.muhaimintech.boilerplate.leads.model.LeadInquiry;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.BeansException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

class LeadNotificationServiceTest {

    private static ObjectProvider<JavaMailSender> providerOf(JavaMailSender sender) {
        return new ObjectProvider<>() {
            @Override
            public JavaMailSender getObject() throws BeansException {
                return sender;
            }

            @Override
            public JavaMailSender getIfAvailable() throws BeansException {
                return sender;
            }

            @Override
            public JavaMailSender getIfUnique() throws BeansException {
                return sender;
            }
        };
    }

    @Test
    void sendsConsultationNotificationWithChannelDeepLink() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        LeadNotificationService service = new LeadNotificationService(
                providerOf(mailSender),
                true,
                "noreply@khitameraat.com",
                "info@khitameraat.com",
                "https://khitameraat.com/"
        );

        LeadInquiry lead = new LeadInquiry();
        ReflectionTestUtils.setField(lead, "id", 42L);
        lead.setName("Usman Tariq");
        lead.setPhone("+92 319 1234567");
        lead.setLocation("Rawalpindi");
        lead.setServiceType("Free Consultation · Home Build");
        lead.setChannel(LeadChannel.CONSULTATION_POPUP);

        service.sendNewLeadNotification(lead);

        ArgumentCaptor<SimpleMailMessage> msgCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(msgCaptor.capture());

        SimpleMailMessage sent = msgCaptor.getValue();
        assertThat(sent.getFrom()).isEqualTo("noreply@khitameraat.com");
        assertThat(sent.getTo()).containsExactly("info@khitameraat.com");
        assertThat(sent.getReplyTo()).isNull();
        assertThat(sent.getSubject()).isEqualTo("New Free Consultation Request #42 — Usman Tariq (Rawalpindi)");
        assertThat(sent.getText())
                .contains("Usman Tariq")
                .contains("+92 319 1234567")
                .contains("Rawalpindi")
                .contains("Free Consultation · Home Build")
                .contains("https://khitameraat.com/admin?tab=leads&channel=CONSULTATION_POPUP");
    }

    @Test
    void sendsEmailInquiryNotificationWithContactEmailDeepLink() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        LeadNotificationService service = new LeadNotificationService(
                providerOf(mailSender),
                true,
                "noreply@khitameraat.com",
                "info@khitameraat.com",
                "https://www.khitameraat.com"
        );

        LeadInquiry lead = new LeadInquiry();
        ReflectionTestUtils.setField(lead, "id", 43L);
        lead.setName("Sana Tariq");
        lead.setEmail("sana@example.com");
        lead.setLocation("Islamabad");
        lead.setServiceType("Collaboration");
        lead.setMessage("Architectural glazing partnership query.");
        lead.setChannel(LeadChannel.CONTACT_EMAIL);

        service.sendNewLeadNotification(lead);

        ArgumentCaptor<SimpleMailMessage> msgCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(msgCaptor.capture());

        SimpleMailMessage sent = msgCaptor.getValue();
        assertThat(sent.getReplyTo()).isEqualTo("sana@example.com");
        assertThat(sent.getSubject()).isEqualTo("New KHI Tameraat Email Inquiry #43 — Sana Tariq (Islamabad)");
        assertThat(sent.getText())
                .contains("sana@example.com")
                .contains("https://www.khitameraat.com/admin?tab=leads&channel=CONTACT_EMAIL");
    }

    @Test
    void skipsSendingWhenMailDisabled() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        LeadNotificationService service = new LeadNotificationService(
                providerOf(mailSender),
                false,
                "noreply@khitameraat.com",
                "info@khitameraat.com",
                ""
        );

        LeadInquiry lead = new LeadInquiry();
        lead.setName("Bilal Khan");
        lead.setPhone("+92 300 1234567");

        service.sendNewLeadNotification(lead);
        verifyNoInteractions(mailSender);
    }
}
