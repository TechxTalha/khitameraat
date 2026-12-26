package com.muhaimintech.boilerplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.muhaimintech.boilerplate.portfolio.model.Project;
import com.muhaimintech.boilerplate.portfolio.model.ProjectCategory;
import com.muhaimintech.boilerplate.portfolio.model.ProjectStatus;
import com.muhaimintech.boilerplate.portfolio.repository.ProjectRepository;
import com.muhaimintech.boilerplate.userManagement.model.User;
import com.muhaimintech.boilerplate.userManagement.model.UserType;
import com.muhaimintech.boilerplate.userManagement.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class SiteAnalyticsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ProjectRepository projectRepository;

    private String loginAsAdmin() throws Exception {
        String username = "analytics_admin_" + UUID.randomUUID().toString().substring(0, 8);
        User admin = new User();
        admin.setUsername(username);
        admin.setPassword(passwordEncoder.encode("StrongPass123!"));
        admin.setEmail(username + "@example.com");
        admin.setName("Analytics Tester");
        admin.setUserType(UserType.ADMIN);
        admin.setRoles(Set.of());
        admin.setAccesses(Set.of());
        admin.setDeleted(false);
        userRepository.saveAndFlush(admin);

        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "username", username,
                                "password", "StrongPass123!"
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void tracksTrafficEngagementPopupFunnelAndExcludesBotsAndAdminPaths() throws Exception {
        mockMvc.perform(get("/api/v1/admin/analytics/overview"))
                .andExpect(status().isUnauthorized());

        Project villa = new Project();
        villa.setTitle("1 Kanal Courtyard Villa");
        villa.setSlug("1-kanal-courtyard-villa-analytics");
        villa.setCategory(ProjectCategory.RESIDENTIAL);
        villa.setStatus(ProjectStatus.COMPLETED);
        villa.setLocation("Bahria Town, Rawalpindi");
        villa.setSummary("Turnkey travertine residence.");
        villa.setPublished(true);
        projectRepository.save(villa);

        String mobileUa = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148";
        String desktopUa = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36";

        // 1. Mobile home view from Google + popup funnel + WhatsApp click
        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", mobileUa)
                        .header("X-Forwarded-For", "198.51.100.10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "PAGE_VIEW",
                                "path", "/",
                                "referrerHost", "https://www.google.com/search?q=khitameraat"
                        ))))
                .andExpect(status().isAccepted());

        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", mobileUa)
                        .header("X-Forwarded-For", "198.51.100.10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "POPUP_SHOWN",
                                "path", "/"
                        ))))
                .andExpect(status().isAccepted());

        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", mobileUa)
                        .header("X-Forwarded-For", "198.51.100.10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "POPUP_SUBMITTED",
                                "path", "/"
                        ))))
                .andExpect(status().isAccepted());

        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", mobileUa)
                        .header("X-Forwarded-For", "198.51.100.10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "WHATSAPP_CLICK",
                                "path", "/",
                                "targetLabel", "Primary Desk (+92 312 1955286)"
                        ))))
                .andExpect(status().isAccepted());

        // 2. Desktop visitor opens project detail + dismisses popup
        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", desktopUa)
                        .header("X-Forwarded-For", "198.51.100.11")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "PAGE_VIEW",
                                "path", "/projects/1-kanal-courtyard-villa-analytics",
                                "utmSource", "instagram"
                        ))))
                .andExpect(status().isAccepted());

        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", desktopUa)
                        .header("X-Forwarded-For", "198.51.100.11")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "POPUP_SHOWN",
                                "path", "/"
                        ))))
                .andExpect(status().isAccepted());

        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", desktopUa)
                        .header("X-Forwarded-For", "198.51.100.11")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "POPUP_DISMISSED",
                                "path", "/"
                        ))))
                .andExpect(status().isAccepted());

        // 3. Admin paths & search bots must be ignored
        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", desktopUa)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "PAGE_VIEW",
                                "path", "/admin/leads"
                        ))))
                .andExpect(status().isAccepted());

        mockMvc.perform(post("/api/v1/events")
                        .header("User-Agent", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "eventType", "PAGE_VIEW",
                                "path", "/services"
                        ))))
                .andExpect(status().isAccepted());

        String adminToken = loginAsAdmin();
        MvcResult overviewRes = mockMvc.perform(get("/api/v1/admin/analytics/overview?days=7")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rangeDays").value(7))
                .andExpect(jsonPath("$.traffic.totalPageViews").value(2))
                .andExpect(jsonPath("$.traffic.uniqueVisitors").value(2))
                .andExpect(jsonPath("$.traffic.whatsappClicks").value(1))
                .andExpect(jsonPath("$.traffic.popupShownCount").value(2))
                .andExpect(jsonPath("$.traffic.popupSubmittedCount").value(1))
                .andExpect(jsonPath("$.traffic.popupDismissedCount").value(1))
                .andExpect(jsonPath("$.traffic.popupConversionRatePercent").value(50))
                .andReturn();

        JsonNode json = objectMapper.readTree(overviewRes.getResponse().getContentAsString());
        assertThat(json.toString())
                .contains("1 Kanal Courtyard Villa")
                .contains("google.com")
                .contains("Campaign · instagram")
                .contains("Primary Desk (+92 312 1955286)")
                .doesNotContain("/admin/leads")
                .doesNotContain("/services");
    }
}
