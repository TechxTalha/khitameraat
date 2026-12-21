package com.muhaimintech.boilerplate.portfolio.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record ProjectGalleryOrderDto(
        @NotEmpty(message = "orderedMediaIds must not be empty.")
        List<Long> orderedMediaIds
) {
}
