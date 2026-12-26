package com.muhaimintech.boilerplate.ai.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;

@Entity
@Table(name = "ai_assistant_settings")
public class AiAssistantSettings {

    @Id
    private Long id = 1L;

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(name = "assistant_name", nullable = false, length = 80)
    private String assistantName;

    @Column(name = "welcome_message", nullable = false, length = 600)
    private String welcomeMessage;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "system_instructions", nullable = false)
    private String systemInstructions;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "training_data", nullable = false)
    private String trainingData;

    @Column(name = "starter_prompts_json", nullable = false, length = 1500)
    private String starterPromptsJson;

    @Column(name = "model_name", nullable = false, length = 80)
    private String modelName;

    @Column(nullable = false)
    private double temperature = 0.3;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        if (updatedAt == null) {
            updatedAt = Instant.now();
        }
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getAssistantName() {
        return assistantName;
    }

    public void setAssistantName(String assistantName) {
        this.assistantName = assistantName;
    }

    public String getWelcomeMessage() {
        return welcomeMessage;
    }

    public void setWelcomeMessage(String welcomeMessage) {
        this.welcomeMessage = welcomeMessage;
    }

    public String getSystemInstructions() {
        return systemInstructions;
    }

    public void setSystemInstructions(String systemInstructions) {
        this.systemInstructions = systemInstructions;
    }

    public String getTrainingData() {
        return trainingData;
    }

    public void setTrainingData(String trainingData) {
        this.trainingData = trainingData;
    }

    public String getStarterPromptsJson() {
        return starterPromptsJson;
    }

    public void setStarterPromptsJson(String starterPromptsJson) {
        this.starterPromptsJson = starterPromptsJson;
    }

    public String getModelName() {
        return modelName;
    }

    public void setModelName(String modelName) {
        this.modelName = modelName;
    }

    public double getTemperature() {
        return temperature;
    }

    public void setTemperature(double temperature) {
        this.temperature = temperature;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
