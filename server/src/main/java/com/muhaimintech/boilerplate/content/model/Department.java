package com.muhaimintech.boilerplate.content.model;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

public enum Department {
    LEADERSHIP,
    MANAGEMENT,
    ENGINEERING,
    DESIGN;

    public static Department fromValue(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Department is required.");
        }
        try {
            return Department.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid department. Allowed values: LEADERSHIP, MANAGEMENT, ENGINEERING, DESIGN."
            );
        }
    }
}
