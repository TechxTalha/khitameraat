package com.muhaimintech.boilerplate.content.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.common.util.DisplayOrderSequencer;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.PartnerBrandRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.PartnerBrandResponseDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamMemberRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamMemberResponseDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamRoleGroupRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamRoleGroupResponseDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TestimonialRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TestimonialResponseDto;
import com.muhaimintech.boilerplate.content.model.PartnerBrand;
import com.muhaimintech.boilerplate.content.model.TeamMember;
import com.muhaimintech.boilerplate.content.model.TeamRoleGroup;
import com.muhaimintech.boilerplate.content.model.Testimonial;
import com.muhaimintech.boilerplate.content.repository.PartnerBrandRepository;
import com.muhaimintech.boilerplate.content.repository.TeamMemberRepository;
import com.muhaimintech.boilerplate.content.repository.TeamRoleGroupRepository;
import com.muhaimintech.boilerplate.content.repository.TestimonialRepository;
import com.muhaimintech.boilerplate.media.service.MediaService;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ContentService {

    private final TeamMemberRepository teamMemberRepository;
    private final TeamRoleGroupRepository teamRoleGroupRepository;
    private final TestimonialRepository testimonialRepository;
    private final PartnerBrandRepository partnerBrandRepository;
    private final MediaService mediaService;

    public ContentService(
            TeamMemberRepository teamMemberRepository,
            TeamRoleGroupRepository teamRoleGroupRepository,
            TestimonialRepository testimonialRepository,
            PartnerBrandRepository partnerBrandRepository,
            MediaService mediaService
    ) {
        this.teamMemberRepository = teamMemberRepository;
        this.teamRoleGroupRepository = teamRoleGroupRepository;
        this.testimonialRepository = testimonialRepository;
        this.partnerBrandRepository = partnerBrandRepository;
        this.mediaService = mediaService;
    }

    // ===== Team Role Groups =====

    @Transactional(readOnly = true)
    public List<TeamRoleGroupResponseDto> listTeamRoleGroups() {
        return teamRoleGroupRepository.findAllByOrderByDisplayOrderAscIdAsc().stream()
                .map(TeamRoleGroupResponseDto::from)
                .toList();
    }

    @Transactional
    public TeamRoleGroupResponseDto createTeamRoleGroup(TeamRoleGroupRequestDto request) {
        String label = request.label().trim();
        String code = toRoleCode(label);
        if (code.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role group name must include letters or numbers.");
        }
        if (TeamRoleGroup.LEADERSHIP_CODE.equals(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Leadership is a built-in role category.");
        }
        if (teamRoleGroupRepository.existsByCodeIgnoreCase(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A team role category with this name already exists.");
        }

        List<TeamRoleGroup> existing = teamRoleGroupRepository.findAllByOrderByDisplayOrderAscIdAsc();
        TeamRoleGroup group = new TeamRoleGroup();
        group.setCode(code);
        group.setLabel(label);
        TeamRoleGroup saved = teamRoleGroupRepository.saveAndFlush(group);

        resequenceRoleGroupsWithLeadershipPinned(existing, saved, request.displayOrder(), true);
        return TeamRoleGroupResponseDto.from(saved);
    }

    @Transactional
    public TeamRoleGroupResponseDto updateTeamRoleGroup(Long id, TeamRoleGroupRequestDto request) {
        List<TeamRoleGroup> beforeOrdered = teamRoleGroupRepository.findAllByOrderByDisplayOrderAscIdAsc();
        TeamRoleGroup target = beforeOrdered.stream()
                .filter(g -> g.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team role category not found."));

        target.setLabel(request.label().trim());
        if (TeamRoleGroup.LEADERSHIP_CODE.equalsIgnoreCase(target.getCode())) {
            target.setDisplayOrder(1);
            return TeamRoleGroupResponseDto.from(teamRoleGroupRepository.saveAndFlush(target));
        }

        resequenceRoleGroupsWithLeadershipPinned(beforeOrdered, target, request.displayOrder(), false);
        return TeamRoleGroupResponseDto.from(target);
    }

    @Transactional
    public void deleteTeamRoleGroup(Long id) {
        TeamRoleGroup target = teamRoleGroupRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team role category not found."));
        if (TeamRoleGroup.LEADERSHIP_CODE.equalsIgnoreCase(target.getCode())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Leadership role category cannot be deleted.");
        }
        if (teamMemberRepository.existsByDepartmentIgnoreCase(target.getCode())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Reassign or remove team members in '" + target.getLabel() + "' before deleting this role."
            );
        }

        teamRoleGroupRepository.delete(target);
        teamRoleGroupRepository.flush();
        compactRoleGroupsAfterChange();
    }

    private void resequenceRoleGroupsWithLeadershipPinned(
            List<TeamRoleGroup> beforeOrdered,
            TeamRoleGroup target,
            int requestedOrder,
            boolean isNew
    ) {
        TeamRoleGroup leadership = null;
        List<TeamRoleGroup> customGroups = new ArrayList<>();
        int previousIndexInCustom = -1;
        int previousOrder = target.getDisplayOrder();

        for (TeamRoleGroup group : beforeOrdered) {
            if (TeamRoleGroup.LEADERSHIP_CODE.equalsIgnoreCase(group.getCode())) {
                leadership = group;
            } else {
                if (group.getId().equals(target.getId())) {
                    previousIndexInCustom = customGroups.size();
                }
                customGroups.add(group);
            }
        }

        if (leadership != null && leadership.getDisplayOrder() != 1) {
            leadership.setDisplayOrder(1);
            teamRoleGroupRepository.save(leadership);
        }

        int offset = leadership != null ? 1 : 0;
        int requestedOffsetOrder = requestedOrder <= 0 ? 0 : Math.max(1, requestedOrder - offset);
        int previousOffsetOrder = Math.max(1, previousOrder - offset);

        List<TeamRoleGroup> arranged = isNew
                ? DisplayOrderSequencer.insertAndCompact(
                        customGroups,
                        target,
                        requestedOffsetOrder,
                        TeamRoleGroup::getDisplayOrder,
                        TeamRoleGroup::setDisplayOrder
                )
                : DisplayOrderSequencer.updateAndCompact(
                        customGroups,
                        target,
                        previousOffsetOrder,
                        previousIndexInCustom,
                        requestedOffsetOrder,
                        TeamRoleGroup::getId,
                        TeamRoleGroup::getDisplayOrder,
                        TeamRoleGroup::setDisplayOrder
                );

        for (int i = 0; i < arranged.size(); i++) {
            arranged.get(i).setDisplayOrder(i + 1 + offset);
        }
        teamRoleGroupRepository.saveAllAndFlush(arranged);
    }

    private void compactRoleGroupsAfterChange() {
        List<TeamRoleGroup> remaining = teamRoleGroupRepository.findAllByOrderByDisplayOrderAscIdAsc();
        TeamRoleGroup leadership = null;
        List<TeamRoleGroup> nonLeadership = new ArrayList<>();
        for (TeamRoleGroup g : remaining) {
            if (TeamRoleGroup.LEADERSHIP_CODE.equalsIgnoreCase(g.getCode())) {
                leadership = g;
            } else {
                nonLeadership.add(g);
            }
        }
        int next = 1;
        if (leadership != null) {
            leadership.setDisplayOrder(next++);
        }
        for (TeamRoleGroup g : nonLeadership) {
            g.setDisplayOrder(next++);
        }
        teamRoleGroupRepository.saveAllAndFlush(remaining);
    }

    private String resolveRoleCodeOrThrow(String rawDepartment) {
        if (rawDepartment == null || rawDepartment.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Team role category is required.");
        }
        String normalized = rawDepartment.trim();
        return teamRoleGroupRepository.findByCodeIgnoreCase(normalized)
                .map(TeamRoleGroup::getCode)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Unknown team role category '" + normalized + "'. Create it in Team Roles first."
                ));
    }

    private String toRoleCode(String label) {
        String base = label.toUpperCase(Locale.ROOT)
                .replaceAll("[^A-Z0-9]+", "_")
                .replaceAll("^_+|_+$", "");
        return base.length() > 50 ? base.substring(0, 50) : base;
    }

    // ===== Team =====

    @Transactional(readOnly = true)
    public List<TeamMemberResponseDto> listPublishedTeam(String department) {
        String dept = department != null && !department.isBlank() ? department.trim() : null;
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
        List<TeamMember> beforeOrdered = teamMemberRepository.findAllByOrderByDisplayOrderAscIdAsc();
        TeamMember member = new TeamMember();
        applyTeamFields(member, request);
        TeamMember saved = teamMemberRepository.saveAndFlush(member);

        List<TeamMember> compacted = DisplayOrderSequencer.insertAndCompact(
                beforeOrdered,
                saved,
                request.displayOrder(),
                TeamMember::getDisplayOrder,
                TeamMember::setDisplayOrder
        );
        teamMemberRepository.saveAllAndFlush(compacted);
        return TeamMemberResponseDto.from(saved, mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public TeamMemberResponseDto updateTeamMember(Long id, TeamMemberRequestDto request) {
        List<TeamMember> beforeOrdered = teamMemberRepository.findAllByOrderByDisplayOrderAscIdAsc();
        int previousIndex = findIndexById(beforeOrdered.stream().map(TeamMember::getId).toList(), id);
        TeamMember existing = teamMemberRepository.findDetailedById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team member not found."));
        int previousOrder = existing.getDisplayOrder();

        applyTeamFields(existing, request);
        List<TeamMember> compacted = DisplayOrderSequencer.updateAndCompact(
                beforeOrdered,
                existing,
                previousOrder,
                previousIndex,
                request.displayOrder(),
                TeamMember::getId,
                TeamMember::getDisplayOrder,
                TeamMember::setDisplayOrder
        );
        teamMemberRepository.saveAllAndFlush(compacted);
        return TeamMemberResponseDto.from(existing, mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public void deleteTeamMember(Long id) {
        if (!teamMemberRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Team member not found.");
        }
        teamMemberRepository.deleteById(id);
        teamMemberRepository.flush();
        List<TeamMember> remaining = teamMemberRepository.findAllByOrderByDisplayOrderAscIdAsc();
        DisplayOrderSequencer.compactRemaining(remaining, TeamMember::getDisplayOrder, TeamMember::setDisplayOrder);
        teamMemberRepository.saveAllAndFlush(remaining);
    }

    private void applyTeamFields(TeamMember member, TeamMemberRequestDto request) {
        member.setName(request.name().trim());
        member.setRoleTitle(request.roleTitle().trim());
        member.setDepartment(resolveRoleCodeOrThrow(request.department()));
        member.setBio(request.bio() != null && !request.bio().isBlank() ? request.bio().trim() : null);
        member.setLinkedinUrl(normalizeOptionalLinkedinUrl(request.linkedinUrl()));
        member.setDisplayOrder(request.displayOrder());
        member.setPublished(request.published());
        member.setPhotoMedia(request.photoMediaId() != null ? mediaService.getAssetEntity(request.photoMediaId()) : null);
    }

    private String normalizeOptionalLinkedinUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            return null;
        }
        String candidate = rawUrl.trim();
        if (!candidate.matches("(?i)^[a-z][a-z0-9+.-]*:.*")) {
            candidate = "https://" + candidate;
        }
        try {
            URI uri = new URI(candidate);
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if (scheme == null
                    || (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme))
                    || host == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "LinkedIn URL must start with https://linkedin.com/in/ or lnkd.in."
                );
            }
            String lowerHost = host.toLowerCase(Locale.ROOT);
            boolean isLinkedinDomain = "linkedin.com".equals(lowerHost)
                    || lowerHost.endsWith(".linkedin.com")
                    || "lnkd.in".equals(lowerHost);
            if (!isLinkedinDomain) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Please enter a valid LinkedIn URL (for example https://www.linkedin.com/in/username)."
                );
            }
            return uri.toString();
        } catch (URISyntaxException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid LinkedIn URL (for example https://www.linkedin.com/in/username)."
            );
        }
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
        List<Testimonial> beforeOrdered = testimonialRepository.findAllByOrderByDisplayOrderAscIdAsc();
        Testimonial testimonial = new Testimonial();
        applyTestimonialFields(testimonial, request);
        Testimonial saved = testimonialRepository.saveAndFlush(testimonial);

        List<Testimonial> compacted = DisplayOrderSequencer.insertAndCompact(
                beforeOrdered,
                saved,
                request.displayOrder(),
                Testimonial::getDisplayOrder,
                Testimonial::setDisplayOrder
        );
        testimonialRepository.saveAllAndFlush(compacted);
        return TestimonialResponseDto.from(saved);
    }

    @Transactional
    public TestimonialResponseDto updateTestimonial(Long id, TestimonialRequestDto request) {
        List<Testimonial> beforeOrdered = testimonialRepository.findAllByOrderByDisplayOrderAscIdAsc();
        int previousIndex = findIndexById(beforeOrdered.stream().map(Testimonial::getId).toList(), id);
        if (previousIndex < 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Testimonial not found.");
        }

        Testimonial existing = beforeOrdered.get(previousIndex);
        int previousOrder = existing.getDisplayOrder();

        applyTestimonialFields(existing, request);
        List<Testimonial> compacted = DisplayOrderSequencer.updateAndCompact(
                beforeOrdered,
                existing,
                previousOrder,
                previousIndex,
                request.displayOrder(),
                Testimonial::getId,
                Testimonial::getDisplayOrder,
                Testimonial::setDisplayOrder
        );
        testimonialRepository.saveAllAndFlush(compacted);
        return TestimonialResponseDto.from(existing);
    }

    @Transactional
    public void deleteTestimonial(Long id) {
        if (!testimonialRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Testimonial not found.");
        }
        testimonialRepository.deleteById(id);
        testimonialRepository.flush();
        List<Testimonial> remaining = testimonialRepository.findAllByOrderByDisplayOrderAscIdAsc();
        DisplayOrderSequencer.compactRemaining(remaining, Testimonial::getDisplayOrder, Testimonial::setDisplayOrder);
        testimonialRepository.saveAllAndFlush(remaining);
    }

    // ===== Partner Brands =====

    @Transactional(readOnly = true)
    public List<PartnerBrandResponseDto> listPublishedBrands() {
        String prefix = mediaService.getPublicUrlPrefix();
        return partnerBrandRepository.findPublished().stream()
                .map(b -> PartnerBrandResponseDto.from(b, prefix))
                .toList();
    }

    @Transactional(readOnly = true)
    public PagedResponse<PartnerBrandResponseDto> listAllBrandsAdmin(Pageable pageable) {
        String prefix = mediaService.getPublicUrlPrefix();
        return PagedResponse.from(
                partnerBrandRepository.findAllBy(pageable).map(b -> PartnerBrandResponseDto.from(b, prefix))
        );
    }

    @Transactional
    public PartnerBrandResponseDto createBrand(PartnerBrandRequestDto request) {
        List<PartnerBrand> beforeOrdered = partnerBrandRepository.findAllByOrderByDisplayOrderAscIdAsc();
        PartnerBrand brand = new PartnerBrand();
        applyBrandFields(brand, request);
        PartnerBrand saved = partnerBrandRepository.saveAndFlush(brand);

        List<PartnerBrand> compacted = DisplayOrderSequencer.insertAndCompact(
                beforeOrdered,
                saved,
                request.displayOrder(),
                PartnerBrand::getDisplayOrder,
                PartnerBrand::setDisplayOrder
        );
        partnerBrandRepository.saveAllAndFlush(compacted);
        return PartnerBrandResponseDto.from(saved, mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public PartnerBrandResponseDto updateBrand(Long id, PartnerBrandRequestDto request) {
        List<PartnerBrand> beforeOrdered = partnerBrandRepository.findAllByOrderByDisplayOrderAscIdAsc();
        int previousIndex = findIndexById(beforeOrdered.stream().map(PartnerBrand::getId).toList(), id);
        PartnerBrand existing = partnerBrandRepository.findDetailedById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Partner brand not found."));
        int previousOrder = existing.getDisplayOrder();

        applyBrandFields(existing, request);
        List<PartnerBrand> compacted = DisplayOrderSequencer.updateAndCompact(
                beforeOrdered,
                existing,
                previousOrder,
                previousIndex,
                request.displayOrder(),
                PartnerBrand::getId,
                PartnerBrand::getDisplayOrder,
                PartnerBrand::setDisplayOrder
        );
        partnerBrandRepository.saveAllAndFlush(compacted);
        return PartnerBrandResponseDto.from(existing, mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public void deleteBrand(Long id) {
        if (!partnerBrandRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Partner brand not found.");
        }
        partnerBrandRepository.deleteById(id);
        partnerBrandRepository.flush();
        List<PartnerBrand> remaining = partnerBrandRepository.findAllByOrderByDisplayOrderAscIdAsc();
        DisplayOrderSequencer.compactRemaining(remaining, PartnerBrand::getDisplayOrder, PartnerBrand::setDisplayOrder);
        partnerBrandRepository.saveAllAndFlush(remaining);
    }

    private void applyBrandFields(PartnerBrand brand, PartnerBrandRequestDto request) {
        brand.setName(request.name().trim());
        brand.setWebsiteUrl(normalizeOptionalWebsiteUrl(request.websiteUrl()));
        brand.setLogoMedia(mediaService.getAssetEntity(request.logoMediaId()));
        brand.setDisplayOrder(request.displayOrder());
        brand.setPublished(request.published());
    }

    private String normalizeOptionalWebsiteUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            return null;
        }
        String candidate = rawUrl.trim();
        if (!candidate.matches("(?i)^[a-z][a-z0-9+.-]*:.*")) {
            candidate = "https://" + candidate;
        }
        try {
            URI uri = new URI(candidate);
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if (scheme == null
                    || (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme))
                    || host == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Brand website URL must start with https:// or http://."
                );
            }
            return uri.toString();
        } catch (URISyntaxException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid brand website URL (for example https://example.com)."
            );
        }
    }

    @Transactional
    public void normalizeDisplayOrders() {
        compactRoleGroupsAfterChange();

        List<TeamMember> team = teamMemberRepository.findAllByOrderByDisplayOrderAscIdAsc();
        DisplayOrderSequencer.compactRemaining(team, TeamMember::getDisplayOrder, TeamMember::setDisplayOrder);
        teamMemberRepository.saveAllAndFlush(team);

        List<Testimonial> testimonials = testimonialRepository.findAllByOrderByDisplayOrderAscIdAsc();
        DisplayOrderSequencer.compactRemaining(testimonials, Testimonial::getDisplayOrder, Testimonial::setDisplayOrder);
        testimonialRepository.saveAllAndFlush(testimonials);

        List<PartnerBrand> brands = partnerBrandRepository.findAllByOrderByDisplayOrderAscIdAsc();
        DisplayOrderSequencer.compactRemaining(brands, PartnerBrand::getDisplayOrder, PartnerBrand::setDisplayOrder);
        partnerBrandRepository.saveAllAndFlush(brands);
    }

    private int findIndexById(List<Long> ids, Long targetId) {
        for (int i = 0; i < ids.size(); i++) {
            if (ids.get(i).equals(targetId)) {
                return i;
            }
        }
        return -1;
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
