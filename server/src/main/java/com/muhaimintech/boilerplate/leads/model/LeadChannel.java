package com.muhaimintech.boilerplate.leads.model;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

public enum LeadChannel {
    CONSULTATION_POPUP,
    CONTACT_EMAIL;

    public static LeadChannel fromValue(String value) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Lead channel cannot be blank.");
        }
        String normalized = value.trim().toUpperCase(Locale.ROOT);
        for (LeadChannel ch : values()) {
            if (ch.name().equals(normalized)) {
                return ch;
            }
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported lead channel: " + value);
    }
}
