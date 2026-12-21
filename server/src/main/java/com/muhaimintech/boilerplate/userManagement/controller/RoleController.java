package com.muhaimintech.boilerplate.userManagement.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.userManagement.dto.RoleRequest;
import com.muhaimintech.boilerplate.userManagement.dto.RoleResponseDto;
import com.muhaimintech.boilerplate.userManagement.service.RoleService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/roles")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @GetMapping
    @PreAuthorize("hasPermission('RBAC', 'ROLE_READ')")
    public ResponseEntity<PagedResponse<RoleResponseDto>> getAllRoles(
            @PageableDefault(size = 20, sort = "id") Pageable pageable
    ) {
        return ResponseEntity.ok(roleService.getAllRoles(pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'ROLE_READ')")
    public ResponseEntity<RoleResponseDto> getRoleById(@PathVariable Integer id) {
        return ResponseEntity.ok(roleService.getRoleById(id));
    }

    @PostMapping
    @PreAuthorize("hasPermission('RBAC', 'ROLE_CREATE')")
    public ResponseEntity<RoleResponseDto> createRole(@Valid @RequestBody RoleRequest roleRequest) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roleService.createRole(roleRequest));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'ROLE_UPDATE')")
    public ResponseEntity<RoleResponseDto> updateRole(
            @PathVariable Integer id,
            @Valid @RequestBody RoleRequest roleRequest
    ) {
        return ResponseEntity.ok(roleService.updateRole(id, roleRequest));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'ROLE_DELETE')")
    public ResponseEntity<Void> deleteRole(@PathVariable Integer id) {
        roleService.deleteRole(id);
        return ResponseEntity.noContent().build();
    }
}
