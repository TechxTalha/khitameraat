package com.muhaimintech.boilerplate.portfolio.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectSummaryDto;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectSummaryDto.ProjectDetailDto;
import com.muhaimintech.boilerplate.portfolio.service.ProjectService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectPublicController {

    private final ProjectService projectService;

    public ProjectPublicController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<ProjectSummaryDto>> listProjects(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(required = false) String q,
            @PageableDefault(size = 12, sort = {"displayOrder", "id"}, direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(projectService.listPublished(category, status, featured, q, pageable));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ProjectDetailDto> getProjectBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(projectService.getPublishedBySlug(slug));
    }
}
