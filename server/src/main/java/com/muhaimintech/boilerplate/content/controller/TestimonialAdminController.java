package com.muhaimintech.boilerplate.content.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TestimonialRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TestimonialResponseDto;
import com.muhaimintech.boilerplate.content.service.ContentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/testimonials")
@PreAuthorize("hasPermission('RBAC', 'TESTIMONIAL_MANAGE')")
public class TestimonialAdminController {

    private final ContentService contentService;

    public TestimonialAdminController(ContentService contentService) {
        this.contentService = contentService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<TestimonialResponseDto>> listAll(
            @PageableDefault(size = 20, sort = {"displayOrder", "id"}, direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(contentService.listAllTestimonialsAdmin(pageable));
    }

    @PostMapping
    public ResponseEntity<TestimonialResponseDto> create(@Valid @RequestBody TestimonialRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contentService.createTestimonial(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TestimonialResponseDto> update(
            @PathVariable Long id,
            @Valid @RequestBody TestimonialRequestDto request
    ) {
        return ResponseEntity.ok(contentService.updateTestimonial(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        contentService.deleteTestimonial(id);
        return ResponseEntity.noContent().build();
    }
}
