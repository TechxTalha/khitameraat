package com.muhaimintech.boilerplate.userManagement.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.userManagement.dto.PermissionRequestDto;
import com.muhaimintech.boilerplate.userManagement.dto.PermissionResponseDto;
import com.muhaimintech.boilerplate.userManagement.model.Permission;
import com.muhaimintech.boilerplate.userManagement.repository.PermissionRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PermissionService {

    private final PermissionRepository permissionRepository;

    public PermissionService(PermissionRepository permissionRepository) {
        this.permissionRepository = permissionRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<PermissionResponseDto> getAllPermissions(Pageable pageable) {
        return PagedResponse.from(
                permissionRepository.findAll(pageable).map(PermissionResponseDto::from)
        );
    }

    @Transactional(readOnly = true)
    public PermissionResponseDto getPermissionById(Integer id) {
        Permission permission = permissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Permission not found."));
        return PermissionResponseDto.from(permission);
    }

    @Transactional
    public PermissionResponseDto createPermission(PermissionRequestDto request) {
        String name = request.name().trim();
        permissionRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Permission with this name already exists.");
        });

        Permission permission = new Permission();
        permission.setName(name);
        permission.setPermissionType(request.permissionType().trim());
        return PermissionResponseDto.from(permissionRepository.save(permission));
    }

    @Transactional
    public PermissionResponseDto updatePermission(Integer id, PermissionRequestDto request) {
        Permission existing = permissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Permission not found."));

        String name = request.name().trim();
        permissionRepository.findByNameIgnoreCase(name)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Another permission with this name already exists.");
                });

        existing.setName(name);
        existing.setPermissionType(request.permissionType().trim());
        return PermissionResponseDto.from(permissionRepository.save(existing));
    }

    @Transactional
    public void deletePermission(Integer id) {
        if (!permissionRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Permission not found.");
        }
        permissionRepository.deleteById(id);
    }
}
