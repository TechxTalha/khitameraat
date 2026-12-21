package com.muhaimintech.boilerplate.userManagement.dto;

import com.muhaimintech.boilerplate.userManagement.model.Role;

import java.util.Comparator;
import java.util.List;

public record RoleResponseDto(
        Integer id,
        String name,
        List<PermissionResponseDto> permissions
) {
    public static RoleResponseDto from(Role role) {
        List<PermissionResponseDto> perms = role.getPermissions() == null
                ? List.of()
                : role.getPermissions().stream()
                .map(PermissionResponseDto::from)
                .sorted(Comparator.comparing(PermissionResponseDto::id, Comparator.nullsLast(Integer::compareTo)))
                .toList();
        return new RoleResponseDto(role.getId(), role.getName(), perms);
    }
}
