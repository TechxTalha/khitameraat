package com.muhaimintech.boilerplate.content.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.PartnerBrandRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.PartnerBrandResponseDto;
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
@RequestMapping("/api/v1/admin/brands")
@PreAuthorize("hasPermission('RBAC', 'BRAND_MANAGE')")
public class PartnerBrandAdminController {

    private final ContentService contentService;

    public PartnerBrandAdminController(ContentService contentService) {
        this.contentService = contentService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<PartnerBrandResponseDto>> listAll(
            @PageableDefault(size = 50, sort = {"displayOrder", "id"}, direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(contentService.listAllBrandsAdmin(pageable));
    }

    @PostMapping
    public ResponseEntity<PartnerBrandResponseDto> create(@Valid @RequestBody PartnerBrandRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contentService.createBrand(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PartnerBrandResponseDto> update(
            @PathVariable Long id,
            @Valid @RequestBody PartnerBrandRequestDto request
    ) {
        return ResponseEntity.ok(contentService.updateBrand(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        contentService.deleteBrand(id);
        return ResponseEntity.noContent().build();
    }
}
