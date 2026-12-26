package com.muhaimintech.boilerplate.leads.model;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

public enum LeadStatus {
    NEW,
    CONTACTED,
    VERIFIED,
    ARCHIVED;

    public static LeadStatus fromValue(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Lead status is required.");
        }
        try {
            return LeadStatus.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid status. Allowed values: NEW, CONTACTED, VERIFIED, ARCHIVED."
            );
        }
    }
}
