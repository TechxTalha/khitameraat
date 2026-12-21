package com.muhaimintech.boilerplate.userManagement.model;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

public enum UserType {
    SUPER_ADMIN,
    ADMIN,
    REGULAR;

    public static UserType fromValue(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User type is required.");
        }
        try {
            return UserType.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid userType. Allowed values: SUPER_ADMIN, ADMIN, REGULAR."
            );
        }
    }

    public boolean isAdminPrivilege() {
        return this == ADMIN || this == SUPER_ADMIN;
    }
}
