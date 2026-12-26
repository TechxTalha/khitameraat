package com.muhaimintech.boilerplate.ai.controller;

import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiChatRequestDto;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiChatResponseDto;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiPublicConfigDto;
import com.muhaimintech.boilerplate.ai.service.AiChatService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai")
public class AiPublicController {

    private final AiChatService aiChatService;

    public AiPublicController(AiChatService aiChatService) {
        this.aiChatService = aiChatService;
    }

    @GetMapping("/config")
    public ResponseEntity<AiPublicConfigDto> getPublicConfig() {
        return ResponseEntity.ok(aiChatService.getPublicConfig());
    }

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponseDto> chat(
            @Valid @RequestBody AiChatRequestDto request,
            HttpServletRequest httpRequest
    ) {
        String clientIp = extractClientIp(httpRequest);
        return ResponseEntity.ok(aiChatService.handleVisitorMessage(request, clientIp));
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
