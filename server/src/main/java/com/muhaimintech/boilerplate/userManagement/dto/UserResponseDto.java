package com.muhaimintech.boilerplate.userManagement.dto;

import com.muhaimintech.boilerplate.userManagement.model.User;
import com.muhaimintech.boilerplate.userManagement.model.UserType;

import java.util.Comparator;
import java.util.List;

public record UserResponseDto(
        Integer id,
        String username,
        String email,
        String phone,
        String name,
        UserType userType,
        List<RoleResponseDto> roles,
        List<AccessProfileResponseDto> accesses
) {
    public static UserResponseDto from(User user) {
        List<RoleResponseDto> roleDtos = user.getRoles() == null
                ? List.of()
                : user.getRoles().stream()
                .map(RoleResponseDto::from)
                .sorted(Comparator.comparing(RoleResponseDto::id, Comparator.nullsLast(Integer::compareTo)))
                .toList();

        List<AccessProfileResponseDto> accessDtos = user.getAccesses() == null
                ? List.of()
                : user.getAccesses().stream()
                .map(AccessProfileResponseDto::from)
                .sorted(Comparator.comparing(AccessProfileResponseDto::id, Comparator.nullsLast(Integer::compareTo)))
                .toList();

        return new UserResponseDto(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getPhone(),
                user.getName(),
                user.getUserType(),
                roleDtos,
                accessDtos
        );
    }
}
