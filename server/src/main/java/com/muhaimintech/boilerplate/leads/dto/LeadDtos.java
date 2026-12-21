package com.muhaimintech.boilerplate.leads.dto;

import com.muhaimintech.boilerplate.leads.model.LeadInquiry;
import com.muhaimintech.boilerplate.leads.model.LeadStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class LeadDtos {

    private LeadDtos() {
    }

    public record LeadRequestDto(
            @NotBlank(message = "Name is required.")
            @Size(max = 255)
            String name,

            @NotBlank(message = "Email is required.")
            @Email(message = "Email must be valid.")
            @Size(max = 255)
            String email,

            @NotBlank(message = "Phone number is required.")
            @Size(max = 50)
            String phone,

            @Size(max = 100)
            String serviceType,

            @Size(max = 255)
            String location,

            @NotBlank(message = "Project details or message is required.")
            @Size(max = 4000)
            String message,

            String turnstileToken
    ) {
    }

    public record LeadSubmissionResponseDto(
            Long id,
            String message
    ) {
    }

    public record LeadStatusUpdateDto(
            @NotBlank(message = "Status is required.")
            String status
    ) {
    }

    public record LeadResponseDto(
            Long id,
            String name,
            String email,
            String phone,
            String serviceType,
            String location,
            String message,
            LeadStatus status,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static LeadResponseDto from(LeadInquiry lead) {
            return new LeadResponseDto(
                    lead.getId(),
                    lead.getName(),
                    lead.getEmail(),
                    lead.getPhone(),
                    lead.getServiceType(),
                    lead.getLocation(),
                    lead.getMessage(),
                    lead.getStatus(),
                    lead.getCreatedAt(),
                    lead.getUpdatedAt()
            );
        }
    }
}
