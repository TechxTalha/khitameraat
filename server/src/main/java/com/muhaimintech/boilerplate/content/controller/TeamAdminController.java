package com.muhaimintech.boilerplate.content.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamMemberRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamMemberResponseDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamRoleGroupRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamRoleGroupResponseDto;
import com.muhaimintech.boilerplate.content.service.ContentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/team")
@PreAuthorize("hasPermission('RBAC', 'TEAM_MANAGE')")
public class TeamAdminController {

    private final ContentService contentService;

    public TeamAdminController(ContentService contentService) {
        this.contentService = contentService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<TeamMemberResponseDto>> listAll(
            @PageableDefault(size = 20, sort = {"displayOrder", "id"}, direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(contentService.listAllTeamAdmin(pageable));
    }

    @PostMapping
    public ResponseEntity<TeamMemberResponseDto> create(@Valid @RequestBody TeamMemberRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contentService.createTeamMember(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TeamMemberResponseDto> update(
            @PathVariable Long id,
            @Valid @RequestBody TeamMemberRequestDto request
    ) {
        return ResponseEntity.ok(contentService.updateTeamMember(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        contentService.deleteTeamMember(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/roles")
    public ResponseEntity<List<TeamRoleGroupResponseDto>> listRoles() {
        return ResponseEntity.ok(contentService.listTeamRoleGroups());
    }

    @PostMapping("/roles")
    public ResponseEntity<TeamRoleGroupResponseDto> createRole(@Valid @RequestBody TeamRoleGroupRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contentService.createTeamRoleGroup(request));
    }

    @PutMapping("/roles/{id}")
    public ResponseEntity<TeamRoleGroupResponseDto> updateRole(
            @PathVariable Long id,
            @Valid @RequestBody TeamRoleGroupRequestDto request
    ) {
        return ResponseEntity.ok(contentService.updateTeamRoleGroup(id, request));
    }

    @DeleteMapping("/roles/{id}")
    public ResponseEntity<Void> deleteRole(@PathVariable Long id) {
        contentService.deleteTeamRoleGroup(id);
        return ResponseEntity.noContent().build();
    }
}
