package com.muhaimintech.boilerplate.media.controller;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.media.dto.MediaAssetResponseDto;
import com.muhaimintech.boilerplate.media.service.MediaService;
import com.muhaimintech.boilerplate.security.AuthenticatedUserPrincipal;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin/media")
public class MediaAdminController {

    private final MediaService mediaService;

    public MediaAdminController(MediaService mediaService) {
        this.mediaService = mediaService;
    }

    @GetMapping
    @PreAuthorize("hasPermission('RBAC', 'MEDIA_UPLOAD') or hasPermission('RBAC', 'PROJECT_MANAGE') or hasPermission('RBAC', 'TEAM_MANAGE')")
    public ResponseEntity<PagedResponse<MediaAssetResponseDto>> listMedia(
            @PageableDefault(size = 24, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(value = "unusedOnly", defaultValue = "false") boolean unusedOnly
    ) {
        return ResponseEntity.ok(mediaService.listAssets(pageable, unusedOnly));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasPermission('RBAC', 'MEDIA_UPLOAD')")
    public ResponseEntity<MediaAssetResponseDto> uploadMedia(
            @RequestPart("file") MultipartFile file,
            @RequestParam(value = "altText", required = false) String altText,
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        Integer uploaderId = principal != null ? principal.getId() : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mediaService.uploadImage(file, altText, uploaderId));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasPermission('RBAC', 'MEDIA_DELETE')")
    public ResponseEntity<Void> deleteMedia(@PathVariable Long id) {
        mediaService.deleteAsset(id);
        return ResponseEntity.noContent().build();
    }
}
