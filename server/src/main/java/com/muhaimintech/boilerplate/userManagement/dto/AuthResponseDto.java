package com.muhaimintech.boilerplate.userManagement.dto;

public record AuthResponseDto(
        String token,
        String tokenType,
        long expiresIn,
        UserResponseDto user
) {
    public AuthResponseDto(String token, long expiresIn, UserResponseDto user) {
        this(token, "Bearer", expiresIn, user);
    }
}
