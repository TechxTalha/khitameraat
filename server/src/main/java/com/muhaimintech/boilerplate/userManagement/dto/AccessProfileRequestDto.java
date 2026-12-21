package com.muhaimintech.boilerplate.userManagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AccessProfileRequestDto(
        @NotBlank(message = "Access profile name is required.")
        @Size(max = 255, message = "Access profile name must not exceed 255 characters.")
        String name
) {
}
