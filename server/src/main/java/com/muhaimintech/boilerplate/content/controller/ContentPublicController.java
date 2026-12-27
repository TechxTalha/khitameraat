package com.muhaimintech.boilerplate.content.controller;

import com.muhaimintech.boilerplate.content.dto.ContentDtos.PartnerBrandResponseDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamMemberResponseDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamRoleGroupResponseDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TestimonialResponseDto;
import com.muhaimintech.boilerplate.content.service.ContentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class ContentPublicController {

    private final ContentService contentService;

    public ContentPublicController(ContentService contentService) {
        this.contentService = contentService;
    }

    @GetMapping("/team")
    public ResponseEntity<List<TeamMemberResponseDto>> listTeam(
            @RequestParam(required = false) String department
    ) {
        return ResponseEntity.ok(contentService.listPublishedTeam(department));
    }

    @GetMapping("/team/roles")
    public ResponseEntity<List<TeamRoleGroupResponseDto>> listTeamRoles() {
        return ResponseEntity.ok(contentService.listTeamRoleGroups());
    }

    @GetMapping("/testimonials")
    public ResponseEntity<List<TestimonialResponseDto>> listTestimonials(
            @RequestParam(required = false) Boolean featured
    ) {
        return ResponseEntity.ok(contentService.listPublishedTestimonials(featured));
    }

    @GetMapping("/brands")
    public ResponseEntity<List<PartnerBrandResponseDto>> listBrands() {
        return ResponseEntity.ok(contentService.listPublishedBrands());
    }
}
