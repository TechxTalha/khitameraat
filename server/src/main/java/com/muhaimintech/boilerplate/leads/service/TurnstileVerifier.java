package com.muhaimintech.boilerplate.leads.service;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Component
public class TurnstileVerifier {

    private static final Logger log = LoggerFactory.getLogger(TurnstileVerifier.class);

    private final boolean enabled;
    private final String secretKey;
    private final String verifyUrl;
    private final RestClient restClient;

    public TurnstileVerifier(
            @Value("${app.turnstile.enabled:false}") boolean enabled,
            @Value("${app.turnstile.secret-key:}") String secretKey,
            @Value("${app.turnstile.verify-url:https://challenges.cloudflare.com/turnstile/v0/siteverify}") String verifyUrl,
            RestClient.Builder restClientBuilder
    ) {
        this.enabled = enabled;
        this.secretKey = secretKey;
        this.verifyUrl = verifyUrl;
        this.restClient = restClientBuilder.build();
    }

    public void verify(String token, String remoteIp) {
        if (!enabled) {
            return;
        }
        if (secretKey == null || secretKey.isBlank()) {
            log.error("Turnstile is enabled but TURNSTILE_SECRET_KEY is not configured.");
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Verification service unavailable.");
        }
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "CAPTCHA verification is required.");
        }

        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("secret", secretKey);
        form.add("response", token.trim());
        if (remoteIp != null && !remoteIp.isBlank()) {
            form.add("remoteip", remoteIp.trim());
        }

        try {
            TurnstileSiteVerifyResponse response = restClient.post()
                    .uri(verifyUrl)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(TurnstileSiteVerifyResponse.class);

            if (response == null || !response.success()) {
                log.warn("Turnstile verification rejected: {}", response != null ? response.errorCodes() : "null response");
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "CAPTCHA verification failed.");
            }
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Turnstile verification request failed", ex);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Unable to verify CAPTCHA.");
        }
    }

    private record TurnstileSiteVerifyResponse(
            boolean success,
            @JsonProperty("error-codes") List<String> errorCodes
    ) {
    }
}
