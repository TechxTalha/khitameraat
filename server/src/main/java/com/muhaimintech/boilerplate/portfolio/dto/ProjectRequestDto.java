package com.muhaimintech.boilerplate.portfolio.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record ProjectRequestDto(
        @NotBlank(message = "Project title is required.")
        @Size(max = 255, message = "Title must not exceed 255 characters.")
        String title,

        @Size(max = 255, message = "Slug must not exceed 255 characters.")
        String slug,

        @NotBlank(message = "Category is required.")
        String category,

        @NotBlank(message = "Status is required.")
        String status,

        @NotBlank(message = "Location is required.")
        @Size(max = 255, message = "Location must not exceed 255 characters.")
        String location,

        @Size(max = 100, message = "Area label must not exceed 100 characters.")
        String areaLabel,

        @Min(value = 1990, message = "Completion year must be valid.")
        @Max(value = 2100, message = "Completion year must be valid.")
        Integer completionYear,

        @NotBlank(message = "Summary is required.")
        @Size(max = 500, message = "Summary must not exceed 500 characters.")
        String summary,

        @Size(max = 4000, message = "Description must not exceed 4000 characters.")
        String description,

        Long coverMediaId,
        boolean featured,
        boolean published,
        int displayOrder,

        @Valid
        List<ProjectImageItemDto> galleryImages
) {
    public record ProjectImageItemDto(
            @NotNull(message = "Media ID is required.")
            Long mediaId,

            @Size(max = 255, message = "Caption must not exceed 255 characters.")
            String caption
    ) {
    }
}
