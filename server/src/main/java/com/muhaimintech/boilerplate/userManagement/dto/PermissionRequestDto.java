package com.muhaimintech.boilerplate.userManagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PermissionRequestDto(
        @NotBlank(message = "Permission name is required.")
        @Size(max = 255, message = "Permission name must not exceed 255 characters.")
        String name,

        @NotBlank(message = "Permission type is required.")
        @Size(max = 50, message = "Permission type must not exceed 50 characters.")
        String permissionType
) {
}
