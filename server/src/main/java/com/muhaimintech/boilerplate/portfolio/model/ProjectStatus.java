package com.muhaimintech.boilerplate.portfolio.model;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

public enum ProjectStatus {
    COMPLETED,
    IN_PROGRESS,
    UPCOMING;

    public static ProjectStatus fromValue(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Project status is required.");
        }
        try {
            return ProjectStatus.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid status. Allowed values: COMPLETED, IN_PROGRESS, UPCOMING."
            );
        }
    }
}
