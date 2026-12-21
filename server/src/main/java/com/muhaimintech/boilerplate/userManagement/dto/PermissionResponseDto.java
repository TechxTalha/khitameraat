package com.muhaimintech.boilerplate.userManagement.dto;

import com.muhaimintech.boilerplate.userManagement.model.Permission;

public record PermissionResponseDto(
        Integer id,
        String name,
        String permissionType
) {
    public static PermissionResponseDto from(Permission permission) {
        return new PermissionResponseDto(
                permission.getId(),
                permission.getName(),
                permission.getPermissionType()
        );
    }
}
