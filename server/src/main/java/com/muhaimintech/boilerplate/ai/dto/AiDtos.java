package com.muhaimintech.boilerplate.ai.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class AiDtos {

    private AiDtos() {
    }

    public enum AiActionType {
        WHATSAPP_SUPPORT,
        CALLBACK_FORM,
        CALL_SUPPORT,
        NAVIGATE_PAGE
    }

    public record AiActionDto(
            AiActionType type,
            String label,
            String description,
            String target,
            String prefillScope,
            String whatsappMessage
    ) {
    }

    public record AiPublicConfigDto(
            boolean enabled,
            boolean liveModelConfigured,
            String assistantName,
            String welcomeMessage,
            List<String> starterPrompts
    ) {
    }

    public record AiChatRequestDto(
            @Size(max = 64)
            String sessionId,

            @NotBlank(message = "Please type a message.")
            @Size(max = 1200, message = "Message cannot exceed 1200 characters.")
            String message,

            @Size(max = 255)
            String currentPage
    ) {
    }

    public record AiChatResponseDto(
            String sessionId,
            String reply,
            String intent,
            List<AiActionDto> actions,
            List<String> suggestedPrompts,
            boolean liveModelUsed
    ) {
    }

    public record AiSettingsDto(
            boolean enabled,
            boolean apiKeyConfigured,
            String defaultModelEnv,
            String assistantName,
            String welcomeMessage,
            String systemInstructions,
            String trainingData,
            List<String> starterPrompts,
            String modelName,
            double temperature,
            Instant updatedAt
    ) {
    }

    public record AiSettingsUpdateDto(
            boolean enabled,

            @NotBlank(message = "Assistant name is required.")
            @Size(max = 80)
            String assistantName,

            @NotBlank(message = "Welcome message is required.")
            @Size(max = 600)
            String welcomeMessage,

            @NotBlank(message = "System instructions are required.")
            @Size(max = 8000)
            String systemInstructions,

            @NotBlank(message = "Training data is required.")
            @Size(max = 120000)
            String trainingData,

            List<@NotBlank @Size(max = 160) String> starterPrompts,

            @NotBlank(message = "Model name is required.")
            @Size(max = 80)
            String modelName,

            @DecimalMin("0.0")
            @DecimalMax("1.2")
            double temperature
    ) {
    }

    public record AiSessionSummaryDto(
            Long id,
            String sessionUuid,
            String lastPagePath,
            String summary,
            String lastIntent,
            int messageCount,
            Long leadId,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record AiMessageRecordDto(
            Long id,
            String role,
            String content,
            List<AiActionDto> actions,
            List<String> suggestedPrompts,
            Instant createdAt
    ) {
    }

    public record AiSessionDetailDto(
            Long id,
            String sessionUuid,
            String lastPagePath,
            String summary,
            String lastIntent,
            int messageCount,
            Long leadId,
            Instant createdAt,
            Instant updatedAt,
            List<AiMessageRecordDto> messages
    ) {
    }
}
