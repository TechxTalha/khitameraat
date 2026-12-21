package com.muhaimintech.boilerplate.content.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamMemberRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamMemberResponseDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TestimonialRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TestimonialResponseDto;
import com.muhaimintech.boilerplate.content.model.Department;
import com.muhaimintech.boilerplate.content.model.TeamMember;
import com.muhaimintech.boilerplate.content.model.Testimonial;
import com.muhaimintech.boilerplate.content.repository.TeamMemberRepository;
import com.muhaimintech.boilerplate.content.repository.TestimonialRepository;
import com.muhaimintech.boilerplate.media.service.MediaService;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ContentService {

    private final TeamMemberRepository teamMemberRepository;
    private final TestimonialRepository testimonialRepository;
    private final MediaService mediaService;

    public ContentService(
            TeamMemberRepository teamMemberRepository,
            TestimonialRepository testimonialRepository,
            MediaService mediaService
    ) {
        this.teamMemberRepository = teamMemberRepository;
        this.testimonialRepository = testimonialRepository;
        this.mediaService = mediaService;
    }

    // ===== Team =====

    @Transactional(readOnly = true)
    public List<TeamMemberResponseDto> listPublishedTeam(String department) {
        Department dept = department != null && !department.isBlank() ? Department.fromValue(department) : null;
        String prefix = mediaService.getPublicUrlPrefix();
        return teamMemberRepository.findPublished(dept).stream()
                .map(m -> TeamMemberResponseDto.from(m, prefix))
                .toList();
    }

    @Transactional(readOnly = true)
    public PagedResponse<TeamMemberResponseDto> listAllTeamAdmin(Pageable pageable) {
        String prefix = mediaService.getPublicUrlPrefix();
        return PagedResponse.from(
                teamMemberRepository.findAllBy(pageable).map(m -> TeamMemberResponseDto.from(m, prefix))
        );
    }

    @Transactional
    public TeamMemberResponseDto createTeamMember(TeamMemberRequestDto request) {
        TeamMember member = new TeamMember();
        applyTeamFields(member, request);
        return TeamMemberResponseDto.from(teamMemberRepository.saveAndFlush(member), mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public TeamMemberResponseDto updateTeamMember(Long id, TeamMemberRequestDto request) {
        TeamMember existing = teamMemberRepository.findDetailedById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team member not found."));
        applyTeamFields(existing, request);
        return TeamMemberResponseDto.from(teamMemberRepository.saveAndFlush(existing), mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public void deleteTeamMember(Long id) {
        if (!teamMemberRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Team member not found.");
        }
        teamMemberRepository.deleteById(id);
    }

    private void applyTeamFields(TeamMember member, TeamMemberRequestDto request) {
        member.setName(request.name().trim());
        member.setRoleTitle(request.roleTitle().trim());
        member.setDepartment(Department.fromValue(request.department()));
        member.setBio(request.bio() != null && !request.bio().isBlank() ? request.bio().trim() : null);
        member.setDisplayOrder(request.displayOrder());
        member.setPublished(request.published());
        member.setPhotoMedia(request.photoMediaId() != null ? mediaService.getAssetEntity(request.photoMediaId()) : null);
    }

    // ===== Testimonials =====

    @Transactional(readOnly = true)
    public List<TestimonialResponseDto> listPublishedTestimonials(Boolean featured) {
        return testimonialRepository.findPublished(featured).stream()
                .map(TestimonialResponseDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PagedResponse<TestimonialResponseDto> listAllTestimonialsAdmin(Pageable pageable) {
        return PagedResponse.from(
                testimonialRepository.findAll(pageable).map(TestimonialResponseDto::from)
        );
    }

    @Transactional
    public TestimonialResponseDto createTestimonial(TestimonialRequestDto request) {
        Testimonial testimonial = new Testimonial();
        applyTestimonialFields(testimonial, request);
        return TestimonialResponseDto.from(testimonialRepository.save(testimonial));
    }

    @Transactional
    public TestimonialResponseDto updateTestimonial(Long id, TestimonialRequestDto request) {
        Testimonial existing = testimonialRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Testimonial not found."));
        applyTestimonialFields(existing, request);
        return TestimonialResponseDto.from(testimonialRepository.save(existing));
    }

    @Transactional
    public void deleteTestimonial(Long id) {
        if (!testimonialRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Testimonial not found.");
        }
        testimonialRepository.deleteById(id);
    }

    private void applyTestimonialFields(Testimonial testimonial, TestimonialRequestDto request) {
        testimonial.setClientName(request.clientName().trim());
        testimonial.setProjectLabel(request.projectLabel() != null && !request.projectLabel().isBlank()
                ? request.projectLabel().trim()
                : null);
        testimonial.setRating(request.rating());
        testimonial.setQuote(request.quote().trim());
        testimonial.setReviewDate(request.reviewDate() != null && !request.reviewDate().isBlank()
                ? request.reviewDate().trim()
                : null);
        testimonial.setFeatured(request.featured());
        testimonial.setPublished(request.published());
        testimonial.setDisplayOrder(request.displayOrder());
    }
}
