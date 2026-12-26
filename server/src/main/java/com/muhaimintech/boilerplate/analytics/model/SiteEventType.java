package com.muhaimintech.boilerplate.analytics.model;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

public enum SiteEventType {
    PAGE_VIEW,
    WHATSAPP_OPEN,
    WHATSAPP_CLICK,
    CALL_CLICK,
    EMAIL_CLICK,
    POPUP_SHOWN,
    POPUP_DISMISSED,
    POPUP_SUBMITTED,
    AI_CHAT_OPEN,
    AI_CHAT_MESSAGE,
    AI_CHAT_LEAD;

    public static SiteEventType fromValue(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Event type is required.");
        }
        try {
            return SiteEventType.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported site event type: " + raw);
        }
    }
}
