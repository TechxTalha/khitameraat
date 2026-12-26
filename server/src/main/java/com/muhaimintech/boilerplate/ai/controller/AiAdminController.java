package com.muhaimintech.boilerplate.ai.controller;

import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiSessionDetailDto;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiSessionSummaryDto;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiSettingsDto;
import com.muhaimintech.boilerplate.ai.dto.AiDtos.AiSettingsUpdateDto;
import com.muhaimintech.boilerplate.ai.service.AiChatService;
import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/ai")
public class AiAdminController {

    private final AiChatService aiChatService;

    public AiAdminController(AiChatService aiChatService) {
        this.aiChatService = aiChatService;
    }

    @GetMapping("/settings")
    @PreAuthorize("hasPermission('RBAC', 'LEAD_READ') or hasPermission('RBAC', 'LEAD_MANAGE')")
    public ResponseEntity<AiSettingsDto> getSettings() {
        return ResponseEntity.ok(aiChatService.getAdminSettings());
    }

    @PutMapping("/settings")
    @PreAuthorize("hasPermission('RBAC', 'LEAD_MANAGE')")
    public ResponseEntity<AiSettingsDto> updateSettings(@Valid @RequestBody AiSettingsUpdateDto request) {
        return ResponseEntity.ok(aiChatService.updateAdminSettings(request));
    }

    @GetMapping("/sessions")
    @PreAuthorize("hasPermission('RBAC', 'LEAD_READ') or hasPermission('RBAC', 'LEAD_MANAGE')")
    public ResponseEntity<PagedResponse<AiSessionSummaryDto>> listSessions(
            @PageableDefault(size = 20, sort = "updatedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(aiChatService.listAdminSessions(pageable));
    }

    @GetMapping("/sessions/{id}")
    @PreAuthorize("hasPermission('RBAC', 'LEAD_READ') or hasPermission('RBAC', 'LEAD_MANAGE')")
    public ResponseEntity<AiSessionDetailDto> getSessionDetail(@PathVariable Long id) {
        return ResponseEntity.ok(aiChatService.getAdminSessionDetail(id));
    }
}
