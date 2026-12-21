package com.muhaimintech.boilerplate.leads.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class LeadRateLimiter {

    private static final int MAX_TRACKED_KEYS = 10_000;

    private final int maxRequests;
    private final long windowSeconds;
    private final ConcurrentHashMap<String, Deque<Instant>> requestWindows = new ConcurrentHashMap<>();

    public LeadRateLimiter(
            @Value("${app.leads.rate-limit-max-requests:5}") int maxRequests,
            @Value("${app.leads.rate-limit-window-seconds:900}") long windowSeconds
    ) {
        this.maxRequests = maxRequests;
        this.windowSeconds = windowSeconds;
    }

    public void checkAllowed(String clientIp) {
        String key = (clientIp == null || clientIp.isBlank()) ? "unknown" : clientIp.trim();
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(windowSeconds);

        if (requestWindows.size() > MAX_TRACKED_KEYS) {
            requestWindows.entrySet().removeIf(entry -> {
                Deque<Instant> timestamps = entry.getValue();
                synchronized (timestamps) {
                    while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
                        timestamps.pollFirst();
                    }
                    return timestamps.isEmpty();
                }
            });
        }

        Deque<Instant> timestamps = requestWindows.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= maxRequests) {
                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Too many inquiries submitted. Please try again later."
                );
            }
            timestamps.addLast(now);
        }
    }
}
