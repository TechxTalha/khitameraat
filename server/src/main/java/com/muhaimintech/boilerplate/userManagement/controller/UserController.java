package com.muhaimintech.boilerplate.userManagement.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.userManagement.dto.UserRequestAPDto;
import com.muhaimintech.boilerplate.userManagement.dto.UserRequestRBACDto;
import com.muhaimintech.boilerplate.userManagement.dto.UserResponseDto;
import com.muhaimintech.boilerplate.userManagement.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasPermission('RBAC', 'USER_READ')")
    public ResponseEntity<PagedResponse<UserResponseDto>> getAllUsers(
            @PageableDefault(size = 20, sort = "id") Pageable pageable
    ) {
        return ResponseEntity.ok(userService.getAllUsers(pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'USER_READ')")
    public ResponseEntity<UserResponseDto> getUserById(@PathVariable Integer id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PostMapping("/rbac")
    @PreAuthorize("hasPermission('RBAC', 'USER_CREATE')")
    public ResponseEntity<UserResponseDto> createRoleBasedUser(@Valid @RequestBody UserRequestRBACDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createRoleBasedUser(request));
    }

    @PutMapping("/rbac/{id}")
    @PreAuthorize("hasPermission('RBAC', 'USER_UPDATE')")
    public ResponseEntity<UserResponseDto> updateRoleBasedUser(
            @PathVariable Integer id,
            @Valid @RequestBody UserRequestRBACDto request
    ) {
        return ResponseEntity.ok(userService.updateRoleBasedUser(id, request));
    }

    @PostMapping("/access")
    @PreAuthorize("hasPermission('RBAC', 'USER_CREATE')")
    public ResponseEntity<UserResponseDto> createAccessBasedUser(@Valid @RequestBody UserRequestAPDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createAccessBasedUser(request));
    }

    @PutMapping("/access/{id}")
    @PreAuthorize("hasPermission('RBAC', 'USER_UPDATE')")
    public ResponseEntity<UserResponseDto> updateAccessBasedUser(
            @PathVariable Integer id,
            @Valid @RequestBody UserRequestAPDto request
    ) {
        return ResponseEntity.ok(userService.updateAccessBasedUser(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'USER_DELETE')")
    public ResponseEntity<Void> deleteUser(@PathVariable Integer id, Principal principal) {
        userService.deleteUser(id, principal != null ? principal.getName() : null);
        return ResponseEntity.noContent().build();
    }
}
