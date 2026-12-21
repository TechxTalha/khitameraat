package com.muhaimintech.boilerplate.portfolio.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectGalleryOrderDto;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectRequestDto;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectSummaryDto;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectSummaryDto.ProjectDetailDto;
import com.muhaimintech.boilerplate.portfolio.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/projects")
@PreAuthorize("hasPermission('RBAC', 'PROJECT_MANAGE')")
public class ProjectAdminController {

    private final ProjectService projectService;

    public ProjectAdminController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<ProjectSummaryDto>> listProjects(
            @PageableDefault(size = 20, sort = {"displayOrder", "id"}, direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(projectService.listAllAdmin(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDetailDto> getProject(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getByIdAdmin(id));
    }

    @PostMapping
    public ResponseEntity<ProjectDetailDto> createProject(@Valid @RequestBody ProjectRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.createProject(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectDetailDto> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequestDto request
    ) {
        return ResponseEntity.ok(projectService.updateProject(id, request));
    }

    @PatchMapping("/{id}/publish")
    public ResponseEntity<ProjectSummaryDto> togglePublish(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        Boolean published = body.get("published");
        if (published == null) {
            throw new IllegalArgumentException("published boolean field is required.");
        }
        return ResponseEntity.ok(projectService.setPublished(id, published));
    }

    @PutMapping("/{id}/images/order")
    public ResponseEntity<ProjectDetailDto> reorderGallery(
            @PathVariable Long id,
            @Valid @RequestBody ProjectGalleryOrderDto request
    ) {
        return ResponseEntity.ok(projectService.reorderGallery(id, request.orderedMediaIds()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }
}
