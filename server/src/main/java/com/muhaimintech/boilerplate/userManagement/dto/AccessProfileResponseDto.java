package com.muhaimintech.boilerplate.userManagement.dto;

import com.muhaimintech.boilerplate.userManagement.model.AccessProfile;

public record AccessProfileResponseDto(
        Integer id,
        String name
) {
    public static AccessProfileResponseDto from(AccessProfile accessProfile) {
        return new AccessProfileResponseDto(accessProfile.getId(), accessProfile.getName());
    }
}
