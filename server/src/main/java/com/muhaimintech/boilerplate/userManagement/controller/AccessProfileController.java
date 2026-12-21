package com.muhaimintech.boilerplate.userManagement.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.userManagement.dto.AccessProfileRequestDto;
import com.muhaimintech.boilerplate.userManagement.dto.AccessProfileResponseDto;
import com.muhaimintech.boilerplate.userManagement.service.AccessProfileService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/access-profiles")
public class AccessProfileController {

    private final AccessProfileService accessProfileService;

    public AccessProfileController(AccessProfileService accessProfileService) {
        this.accessProfileService = accessProfileService;
    }

    @GetMapping
    @PreAuthorize("hasPermission('RBAC', 'ACCESS_PROFILE_READ')")
    public ResponseEntity<PagedResponse<AccessProfileResponseDto>> getAllAccesses(
            @PageableDefault(size = 20, sort = "id") Pageable pageable
    ) {
        return ResponseEntity.ok(accessProfileService.getAllAccessProfiles(pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'ACCESS_PROFILE_READ')")
    public ResponseEntity<AccessProfileResponseDto> getAccessProfileById(@PathVariable Integer id) {
        return ResponseEntity.ok(accessProfileService.getAccessProfileById(id));
    }

    @PostMapping
    @PreAuthorize("hasPermission('RBAC', 'ACCESS_PROFILE_CREATE')")
    public ResponseEntity<AccessProfileResponseDto> createAccessProfile(
            @Valid @RequestBody AccessProfileRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(accessProfileService.createAccessProfile(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'ACCESS_PROFILE_UPDATE')")
    public ResponseEntity<AccessProfileResponseDto> updateAccessProfile(
            @PathVariable Integer id,
            @Valid @RequestBody AccessProfileRequestDto request
    ) {
        return ResponseEntity.ok(accessProfileService.updateAccessProfile(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'ACCESS_PROFILE_DELETE')")
    public ResponseEntity<Void> deleteAccessProfile(@PathVariable Integer id) {
        accessProfileService.deleteAccessProfile(id);
        return ResponseEntity.noContent().build();
    }
}
