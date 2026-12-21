package com.muhaimintech.boilerplate.leads.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadResponseDto;
import com.muhaimintech.boilerplate.leads.dto.LeadDtos.LeadStatusUpdateDto;
import com.muhaimintech.boilerplate.leads.service.LeadService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/leads")
public class LeadAdminController {

    private final LeadService leadService;

    public LeadAdminController(LeadService leadService) {
        this.leadService = leadService;
    }

    @GetMapping
    @PreAuthorize("hasPermission('RBAC', 'LEAD_READ') or hasPermission('RBAC', 'LEAD_MANAGE')")
    public ResponseEntity<PagedResponse<LeadResponseDto>> listLeads(
            @RequestParam(required = false) String status,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(leadService.listLeads(status, pageable));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasPermission('RBAC', 'LEAD_MANAGE')")
    public ResponseEntity<LeadResponseDto> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody LeadStatusUpdateDto request
    ) {
        return ResponseEntity.ok(leadService.updateStatus(id, request.status()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'LEAD_MANAGE')")
    public ResponseEntity<Void> deleteLead(@PathVariable Long id) {
        leadService.deleteLead(id);
        return ResponseEntity.noContent().build();
    }
}
