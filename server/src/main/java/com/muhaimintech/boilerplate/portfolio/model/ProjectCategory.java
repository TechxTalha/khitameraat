package com.muhaimintech.boilerplate.portfolio.model;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

public enum ProjectCategory {
    RESIDENTIAL,
    COMMERCIAL,
    RENOVATION,
    DESIGN;

    public static ProjectCategory fromValue(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Project category is required.");
        }
        try {
            return ProjectCategory.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid category. Allowed values: RESIDENTIAL, COMMERCIAL, RENOVATION, DESIGN."
            );
        }
    }
}
