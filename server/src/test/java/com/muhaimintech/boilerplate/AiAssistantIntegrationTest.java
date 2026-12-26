package com.muhaimintech.boilerplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiActionDto;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiActionType;
import com.muhaimintech.boilerplate.ai.service.OpenAiChatClient;
import com.muhaimintech.boilerplate.ai.service.OpenAiChatClient.StructuredAiOutput;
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
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AiAssistantIntegrationTest {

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

    @MockitoBean
    private OpenAiChatClient openAiChatClient;

    private String loginAs(UserType userType) throws Exception {
        String username = "ai_tester_" + UUID.randomUUID().toString().substring(0, 8);
        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode("StrongPass123!"));
        user.setEmail(username + "@example.com");
        user.setName("AI Tester");
        user.setUserType(userType);
        user.setRoles(Set.of());
        user.setAccesses(Set.of());
        user.setDeleted(false);
        userRepository.saveAndFlush(user);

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
    void publicConfigAdminTrainingChatDynamicActionsAndLeadLinkingWork() throws Exception {
        when(openAiChatClient.isConfigured()).thenReturn(true);
        when(openAiChatClient.getDefaultModel()).thenReturn("gpt-4o-mini");

        // 1. Public config endpoint is openly accessible without exposing system/training prompts
        mockMvc.perform(get("/api/v1/ai/config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(true))
                .andExpect(jsonPath("$.liveModelConfigured").value(true))
                .andExpect(jsonPath("$.assistantName").value("KHI Engineering Advisor"));

        // Admin endpoints require admin permissions
        mockMvc.perform(get("/api/v1/admin/ai/settings"))
                .andExpect(status().isUnauthorized());

        String regularToken = loginAs(UserType.REGULAR);
        mockMvc.perform(get("/api/v1/admin/ai/settings")
                        .header("Authorization", "Bearer " + regularToken))
                .andExpect(status().isForbidden());

        // 2. Admin can read and update full-page training data
        String adminToken = loginAs(UserType.ADMIN);
        String customTraining = "KHI Tameraat builds 60-grade steel residences across Rawalpindi, Islamabad, and Lahore.\nCustom FAQ: Turnkey timeline is 10-14 months.";
        mockMvc.perform(put("/api/v1/admin/ai/settings")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "enabled", true,
                                "assistantName", "KHI Studio Engineer",
                                "welcomeMessage", "Assalam-o-Alaikum! Ask about Punjab home builds.",
                                "systemInstructions", "Respond clearly in English or Roman Urdu without pricing.",
                                "trainingData", customTraining,
                                "starterPrompts", List.of("Talk to real engineer", "Grey structure query"),
                                "modelName", "gpt-4o-mini",
                                "temperature", 0.25
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assistantName").value("KHI Studio Engineer"))
                .andExpect(jsonPath("$.trainingData").value(customTraining));

        // 3. Pricing guardrail strips any accidental price figures + forces callback & support options
        when(openAiChatClient.requestStructuredReply(anyString(), anyDouble(), anyList()))
                .thenReturn(Optional.of(new StructuredAiOutput(
                        "Normally this costs around Rs. 4,500 per sq ft in Rawalpindi.",
                        "PRICING_INQUIRY",
                        "10 Marla Grey Structure query in Rawalpindi",
                        List.of("Request Callback"),
                        List.of(new AiActionDto(
                                AiActionType.NAVIGATE_PAGE,
                                "See Bad Route",
                                null,
                                "https://evil.example.com",
                                null,
                                null
                        ))
                )));

        MvcResult chatRes = mockMvc.perform(post("/api/v1/ai/chat")
                        .header("X-Forwarded-For", "198.51.100.55")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "message", "10 marla grey structure ka rate kya hai aur real support chahiye",
                                "currentPage", "/services"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sessionId").isNotEmpty())
                .andExpect(jsonPath("$.liveModelUsed").value(true))
                .andReturn();

        JsonNode chatJson = objectMapper.readTree(chatRes.getResponse().getContentAsString());
        String sessionId = chatJson.get("sessionId").asText();
        assertThat(chatJson.get("reply").asText()).doesNotContain("4,500");
        assertThat(chatJson.get("actions").toString())
                .contains("WHATSAPP_SUPPORT")
                .contains("CALLBACK_FORM")
                .doesNotContain("evil.example.com");

        // 4. Submitting an inline Free Consultation callback links the lead to the AI transcript
        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "198.51.100.56")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Tariq Mehmood",
                                "phone", "0319 1234567",
                                "location", "Rawalpindi",
                                "serviceType", "Free Consultation · Grey Structure",
                                "channel", "CONSULTATION_POPUP",
                                "chatSessionId", sessionId
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber());

        // 5. Admin sessions endpoint exposes the transcript and linked leadId
        MvcResult sessionsRes = mockMvc.perform(get("/api/v1/admin/ai/sessions")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andReturn();

        long dbSessionId = objectMapper.readTree(sessionsRes.getResponse().getContentAsString())
                .get("content").get(0).get("id").asLong();

        mockMvc.perform(get("/api/v1/admin/ai/sessions/" + dbSessionId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.leadId").isNumber())
                .andExpect(jsonPath("$.messages.length()").value(2));
    }

    @Test
    void topicSpecificGroundedFallbackAnswersDistinctQuestionsCleanlyWithoutLiveModel() throws Exception {
        when(openAiChatClient.isConfigured()).thenReturn(false);

        Project sample = new Project();
        sample.setTitle("1 Kanal Residential House, Rawalpindi");
        sample.setSlug("test-1-kanal-rawalpindi");
        sample.setCategory(ProjectCategory.RESIDENTIAL);
        sample.setStatus(ProjectStatus.COMPLETED);
        sample.setLocation("Satellite Town, Rawalpindi");
        sample.setAreaLabel("1 Kanal");
        sample.setSummary("Turnkey family residence with basement and travertine facade.");
        sample.setPublished(true);
        sample.setFeatured(true);
        sample.setDisplayOrder(1);
        projectRepository.saveAndFlush(sample);

        MvcResult greyRes = mockMvc.perform(post("/api/v1/ai/chat")
                        .header("X-Forwarded-For", "198.51.100.77")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "message", "How does Grey Structure work?",
                                "currentPage", "/services"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.liveModelUsed").value(false))
                .andExpect(jsonPath("$.intent").value("CONSTRUCTION_METHOD"))
                .andReturn();

        JsonNode greyJson = objectMapper.readTree(greyRes.getResponse().getContentAsString());
        assertThat(greyJson.get("reply").asText()).contains("Grade-60").contains("Turnkey");
        assertThat(greyJson.get("actions").size()).isLessThanOrEqualTo(1);

        MvcResult projectsRes = mockMvc.perform(post("/api/v1/ai/chat")
                        .header("X-Forwarded-For", "198.51.100.77")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "sessionId", greyJson.get("sessionId").asText(),
                                "message", "Show completed projects",
                                "currentPage", "/"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.intent").value("PORTFOLIO_INQUIRY"))
                .andReturn();

        JsonNode projectsJson = objectMapper.readTree(projectsRes.getResponse().getContentAsString());
        assertThat(projectsJson.get("reply").asText()).contains("Satellite Town, Rawalpindi");

        MvcResult officeRes = mockMvc.perform(post("/api/v1/ai/chat")
                        .header("X-Forwarded-For", "198.51.100.77")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "sessionId", greyJson.get("sessionId").asText(),
                                "message", "Where is your office located?",
                                "currentPage", "/"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.intent").value("OFFICE_COVERAGE"))
                .andReturn();

        JsonNode officeJson = objectMapper.readTree(officeRes.getResponse().getContentAsString());
        assertThat(officeJson.get("reply").asText()).contains("Satellite Town").contains("Rawalpindi");
        assertThat(officeJson.get("reply").asText()).isNotEqualTo(greyJson.get("reply").asText());
    }
}
