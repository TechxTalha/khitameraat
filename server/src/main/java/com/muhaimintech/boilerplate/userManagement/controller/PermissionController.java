package com.muhaimintech.boilerplate.userManagement.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.userManagement.dto.PermissionRequestDto;
import com.muhaimintech.boilerplate.userManagement.dto.PermissionResponseDto;
import com.muhaimintech.boilerplate.userManagement.service.PermissionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/permissions")
public class PermissionController {

    private final PermissionService permissionService;

    public PermissionController(PermissionService permissionService) {
        this.permissionService = permissionService;
    }

    @GetMapping
    @PreAuthorize("hasPermission('RBAC', 'PERMISSION_READ')")
    public ResponseEntity<PagedResponse<PermissionResponseDto>> getAllPermissions(
            @PageableDefault(size = 20, sort = "id") Pageable pageable
    ) {
        return ResponseEntity.ok(permissionService.getAllPermissions(pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'PERMISSION_READ')")
    public ResponseEntity<PermissionResponseDto> getPermissionById(@PathVariable Integer id) {
        return ResponseEntity.ok(permissionService.getPermissionById(id));
    }

    @PostMapping
    @PreAuthorize("hasPermission('RBAC', 'PERMISSION_CREATE')")
    public ResponseEntity<PermissionResponseDto> createPermission(
            @Valid @RequestBody PermissionRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(permissionService.createPermission(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'PERMISSION_UPDATE')")
    public ResponseEntity<PermissionResponseDto> updatePermission(
            @PathVariable Integer id,
            @Valid @RequestBody PermissionRequestDto request
    ) {
        return ResponseEntity.ok(permissionService.updatePermission(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'PERMISSION_DELETE')")
    public ResponseEntity<Void> deletePermission(@PathVariable Integer id) {
        permissionService.deletePermission(id);
        return ResponseEntity.noContent().build();
    }
}
