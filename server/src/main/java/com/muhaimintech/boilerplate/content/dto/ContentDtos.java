package com.muhaimintech.boilerplate.content.dto;

import com.muhaimintech.boilerplate.content.model.PartnerBrand;
import com.muhaimintech.boilerplate.content.model.TeamMember;
import com.muhaimintech.boilerplate.content.model.TeamRoleGroup;
import com.muhaimintech.boilerplate.content.model.Testimonial;
import com.muhaimintech.boilerplate.media.dto.MediaAssetResponseDto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ContentDtos {

    private ContentDtos() {
    }

    public record TeamRoleGroupRequestDto(
            @NotBlank(message = "Role group name is required.")
            @Size(max = 80, message = "Role group name cannot exceed 80 characters.")
            String label,

            int displayOrder
    ) {
    }

    public record TeamRoleGroupResponseDto(
            Long id,
            String code,
            String label,
            int displayOrder,
            boolean locked
    ) {
        public static TeamRoleGroupResponseDto from(TeamRoleGroup group) {
            return new TeamRoleGroupResponseDto(
                    group.getId(),
                    group.getCode(),
                    group.getLabel(),
                    group.getDisplayOrder(),
                    TeamRoleGroup.LEADERSHIP_CODE.equalsIgnoreCase(group.getCode())
            );
        }
    }

    public record TeamMemberRequestDto(
            @NotBlank(message = "Name is required.")
            @Size(max = 255)
            String name,

            @NotBlank(message = "Role title is required.")
            @Size(max = 255)
            String roleTitle,

            @NotBlank(message = "Department is required.")
            @Size(max = 50)
            String department,

            @Size(max = 2000)
            String bio,

            @Size(max = 500, message = "LinkedIn URL cannot exceed 500 characters.")
            String linkedinUrl,

            Long photoMediaId,
            int displayOrder,
            boolean published
    ) {
    }

    public record TeamMemberResponseDto(
            Long id,
            String name,
            String roleTitle,
            String department,
            String bio,
            String linkedinUrl,
            MediaAssetResponseDto photo,
            int displayOrder,
            boolean published,
            Instant updatedAt
    ) {
        public static TeamMemberResponseDto from(TeamMember member, String publicUrlPrefix) {
            MediaAssetResponseDto photo = member.getPhotoMedia() == null
                    ? null
                    : MediaAssetResponseDto.from(member.getPhotoMedia(), publicUrlPrefix);
            return new TeamMemberResponseDto(
                    member.getId(),
                    member.getName(),
                    member.getRoleTitle(),
                    member.getDepartment(),
                    member.getBio(),
                    member.getLinkedinUrl(),
                    photo,
                    member.getDisplayOrder(),
                    member.isPublished(),
                    member.getUpdatedAt()
            );
        }
    }

    public record TestimonialRequestDto(
            @NotBlank(message = "Client name is required.")
            @Size(max = 255)
            String clientName,

            @Size(max = 255)
            String projectLabel,

            @jakarta.validation.constraints.Min(value = 1, message = "Rating must be between 1 and 5.")
            @jakarta.validation.constraints.Max(value = 5, message = "Rating must be between 1 and 5.")
            int rating,

            @NotBlank(message = "Quote is required.")
            @Size(max = 2000)
            String quote,

            @Size(max = 50)
            String reviewDate,

            boolean featured,
            boolean published,
            int displayOrder
    ) {
    }

    public record TestimonialResponseDto(
            Long id,
            String clientName,
            String projectLabel,
            int rating,
            String quote,
            String reviewDate,
            boolean featured,
            boolean published,
            int displayOrder,
            Instant createdAt
    ) {
        public static TestimonialResponseDto from(Testimonial testimonial) {
            return new TestimonialResponseDto(
                    testimonial.getId(),
                    testimonial.getClientName(),
                    testimonial.getProjectLabel(),
                    testimonial.getRating(),
                    testimonial.getQuote(),
                    testimonial.getReviewDate(),
                    testimonial.isFeatured(),
                    testimonial.isPublished(),
                    testimonial.getDisplayOrder(),
                    testimonial.getCreatedAt()
            );
        }
    }

    public record PartnerBrandRequestDto(
            @NotBlank(message = "Brand name is required.")
            @Size(max = 120, message = "Brand name cannot exceed 120 characters.")
            String name,

            @Size(max = 500, message = "Website URL cannot exceed 500 characters.")
            String websiteUrl,

            @NotNull(message = "Brand logo image is required.")
            Long logoMediaId,

            int displayOrder,
            boolean published
    ) {
    }

    public record PartnerBrandResponseDto(
            Long id,
            String name,
            String websiteUrl,
            MediaAssetResponseDto logo,
            int displayOrder,
            boolean published,
            Instant updatedAt
    ) {
        public static PartnerBrandResponseDto from(PartnerBrand brand, String publicUrlPrefix) {
            MediaAssetResponseDto logo = brand.getLogoMedia() == null
                    ? null
                    : MediaAssetResponseDto.from(brand.getLogoMedia(), publicUrlPrefix);
            return new PartnerBrandResponseDto(
                    brand.getId(),
                    brand.getName(),
                    brand.getWebsiteUrl(),
                    logo,
                    brand.getDisplayOrder(),
                    brand.isPublished(),
                    brand.getUpdatedAt()
            );
        }
    }
}
