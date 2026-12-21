package com.muhaimintech.boilerplate.userManagement.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.userManagement.dto.RoleRequest;
import com.muhaimintech.boilerplate.userManagement.dto.RoleResponseDto;
import com.muhaimintech.boilerplate.userManagement.model.Permission;
import com.muhaimintech.boilerplate.userManagement.model.Role;
import com.muhaimintech.boilerplate.userManagement.repository.PermissionRepository;
import com.muhaimintech.boilerplate.userManagement.repository.RoleRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.Set;

@Service
public class RoleService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    public RoleService(RoleRepository roleRepository, PermissionRepository permissionRepository) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<RoleResponseDto> getAllRoles(Pageable pageable) {
        return PagedResponse.from(
                roleRepository.findAll(pageable).map(RoleResponseDto::from)
        );
    }

    @Transactional(readOnly = true)
    public RoleResponseDto getRoleById(Integer id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Role not found."));
        return RoleResponseDto.from(role);
    }

    @Transactional
    public RoleResponseDto createRole(RoleRequest request) {
        String name = request.getName().trim();
        roleRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Role with this name already exists.");
        });

        Set<Permission> permissions = resolvePermissions(request.getPermissionIds());

        Role role = new Role();
        role.setName(name);
        role.setPermissions(permissions);
        return RoleResponseDto.from(roleRepository.save(role));
    }

    @Transactional
    public RoleResponseDto updateRole(Integer id, RoleRequest request) {
        Role existing = roleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Role not found."));

        String name = request.getName().trim();
        roleRepository.findByNameIgnoreCase(name)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Another role with this name already exists.");
                });

        Set<Permission> permissions = resolvePermissions(request.getPermissionIds());
        existing.setName(name);
        existing.setPermissions(permissions);
        return RoleResponseDto.from(roleRepository.save(existing));
    }

    @Transactional
    public void deleteRole(Integer id) {
        if (!roleRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Role not found.");
        }
        roleRepository.deleteById(id);
    }

    private Set<Permission> resolvePermissions(Set<Integer> permissionIds) {
        if (permissionIds == null || permissionIds.isEmpty()) {
            return new HashSet<>();
        }
        Set<Permission> permissions = new HashSet<>(permissionRepository.findAllById(permissionIds));
        if (permissions.size() != permissionIds.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "One or more permission IDs are invalid.");
        }
        return permissions;
    }
}
