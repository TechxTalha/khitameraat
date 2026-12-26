package com.muhaimintech.boilerplate.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiActionDto;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiActionType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * HTTP client for OpenAI Chat Completions (and compatible endpoints) using structured JSON Schema output
 * so assistant responses reliably pair natural text with typed dynamic UI actions.
 */
@Component
public class OpenAiChatClient {

    private static final Logger log = LoggerFactory.getLogger(OpenAiChatClient.class);

    public record StructuredAiOutput(
            String reply,
            String intent,
            String summary,
            List<String> suggestedPrompts,
            List<AiActionDto> actions
    ) {
    }

    private final String apiKey;
    private final String baseUrl;
    private final String defaultModel;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    public OpenAiChatClient(
            @Value("${app.ai.api-key:}") String apiKey,
            @Value("${app.ai.base-url:https://api.openai.com/v1}") String baseUrl,
            @Value("${app.ai.default-model:gpt-4o-mini}") String defaultModel,
            ObjectMapper objectMapper,
            RestClient.Builder restClientBuilder
    ) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        String normalizedBase = baseUrl != null ? baseUrl.trim() : "https://api.openai.com/v1";
        this.baseUrl = normalizedBase.endsWith("/")
                ? normalizedBase.substring(0, normalizedBase.length() - 1)
                : normalizedBase;
        this.defaultModel = (defaultModel != null && !defaultModel.isBlank()) ? defaultModel.trim() : "gpt-4o-mini";
        this.objectMapper = objectMapper;

        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        requestFactory.setReadTimeout(Duration.ofSeconds(25));
        this.restClient = restClientBuilder.requestFactory(requestFactory).build();
    }

    public boolean isConfigured() {
        return !apiKey.isBlank();
    }

    public String getDefaultModel() {
        return defaultModel;
    }

    public Optional<StructuredAiOutput> requestStructuredReply(
            String configuredModel,
            double temperature,
            List<Map<String, String>> messages
    ) {
        if (!isConfigured()) {
            return Optional.empty();
        }

        String modelToUse = (configuredModel != null && !configuredModel.isBlank())
                ? configuredModel.trim()
                : defaultModel;

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", modelToUse);
        body.put("temperature", Math.max(0.0, Math.min(1.2, temperature)));
        body.put("max_tokens", 700);
        body.put("messages", messages);
        body.put("response_format", buildResponseSchema());

        try {
            String rawResponse = restClient.post()
                    .uri(baseUrl + "/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            if (rawResponse == null || rawResponse.isBlank()) {
                log.warn("OpenAI returned an empty response body.");
                return Optional.empty();
            }

            JsonNode root = objectMapper.readTree(rawResponse);
            String content = root.path("choices").path(0).path("message").path("content").asText("");
            if (content.isBlank()) {
                log.warn("OpenAI response did not include message content.");
                return Optional.empty();
            }

            String cleanedJson = stripCodeFence(content);
            JsonNode payload = objectMapper.readTree(cleanedJson);

            String reply = payload.path("reply").asText("").trim();
            if (reply.isBlank()) {
                return Optional.empty();
            }

            String intent = payload.path("intent").asText("GENERAL_INFO").trim();
            String summary = payload.path("summary").asText("").trim();

            List<String> prompts = new ArrayList<>();
            JsonNode promptsNode = payload.path("suggestedPrompts");
            if (promptsNode.isArray()) {
                for (JsonNode p : promptsNode) {
                    String text = p.asText("").trim();
                    if (!text.isEmpty() && prompts.size() < 3) {
                        prompts.add(text);
                    }
                }
            }

            List<AiActionDto> actions = new ArrayList<>();
            JsonNode actionsNode = payload.path("actions");
            if (actionsNode.isArray()) {
                for (JsonNode a : actionsNode) {
                    AiActionType type = parseActionType(a.path("type").asText(""));
                    if (type == null) continue;
                    String label = a.path("label").asText("").trim();
                    if (label.isEmpty()) continue;
                    actions.add(new AiActionDto(
                            type,
                            label,
                            trimEmptyToNull(a.path("description").asText("")),
                            trimEmptyToNull(a.path("target").asText("")),
                            trimEmptyToNull(a.path("prefillScope").asText("")),
                            trimEmptyToNull(a.path("whatsappMessage").asText(""))
                    ));
                }
            }

            return Optional.of(new StructuredAiOutput(reply, intent, summary, prompts, actions));
        } catch (Exception ex) {
            log.error("OpenAI completion call failed cleanly falling back: {}", ex.getMessage());
            return Optional.empty();
        }
    }

    private static AiActionType parseActionType(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return AiActionType.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private static String stripCodeFence(String text) {
        String trimmed = text.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            int lastFence = trimmed.lastIndexOf("```");
            if (firstNewline > 0 && lastFence > firstNewline) {
                return trimmed.substring(firstNewline + 1, lastFence).trim();
            }
        }
        return trimmed;
    }

    private static String trimEmptyToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }

    private static Map<String, Object> buildResponseSchema() {
        Map<String, Object> actionProps = new LinkedHashMap<>();
        actionProps.put("type", Map.of(
                "type", "string",
                "enum", List.of("WHATSAPP_SUPPORT", "CALLBACK_FORM", "CALL_SUPPORT", "NAVIGATE_PAGE")
        ));
        actionProps.put("label", Map.of("type", "string"));
        actionProps.put("description", Map.of("type", "string"));
        actionProps.put("target", Map.of("type", "string"));
        actionProps.put("prefillScope", Map.of("type", "string"));
        actionProps.put("whatsappMessage", Map.of("type", "string"));

        Map<String, Object> actionItemSchema = new LinkedHashMap<>();
        actionItemSchema.put("type", "object");
        actionItemSchema.put("additionalProperties", false);
        actionItemSchema.put("required", List.of("type", "label", "description", "target", "prefillScope", "whatsappMessage"));
        actionItemSchema.put("properties", actionProps);

        Map<String, Object> rootProps = new LinkedHashMap<>();
        rootProps.put("reply", Map.of("type", "string"));
        rootProps.put("intent", Map.of(
                "type", "string",
                "enum", List.of(
                        "GENERAL_INFO",
                        "PRICING_INQUIRY",
                        "PORTFOLIO_BROWSE",
                        "REAL_SUPPORT",
                        "CALLBACK_REQUEST",
                        "PROJECT_INQUIRY"
                )
        ));
        rootProps.put("summary", Map.of("type", "string"));
        rootProps.put("suggestedPrompts", Map.of(
                "type", "array",
                "items", Map.of("type", "string")
        ));
        rootProps.put("actions", Map.of(
                "type", "array",
                "items", actionItemSchema
        ));

        Map<String, Object> rootSchema = new LinkedHashMap<>();
        rootSchema.put("type", "object");
        rootSchema.put("additionalProperties", false);
        rootSchema.put("required", List.of("reply", "intent", "summary", "suggestedPrompts", "actions"));
        rootSchema.put("properties", rootProps);

        Map<String, Object> jsonSchemaWrapper = new LinkedHashMap<>();
        jsonSchemaWrapper.put("name", "khi_engineering_reply");
        jsonSchemaWrapper.put("strict", true);
        jsonSchemaWrapper.put("schema", rootSchema);

        return Map.of(
                "type", "json_schema",
                "json_schema", jsonSchemaWrapper
        );
    }
}
