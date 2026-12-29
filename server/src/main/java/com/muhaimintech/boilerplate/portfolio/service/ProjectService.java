package com.muhaimintech.boilerplate.portfolio.service;

import com.muhaimintech.boilerplate.common.dto.PagedResponse;
import com.muhaimintech.boilerplate.common.util.DisplayOrderSequencer;
import com.muhaimintech.boilerplate.media.model.MediaAsset;
import com.muhaimintech.boilerplate.media.service.MediaService;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectRequestDto;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectSummaryDto;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectSummaryDto.ProjectDetailDto;
import com.muhaimintech.boilerplate.portfolio.model.Project;
import com.muhaimintech.boilerplate.portfolio.model.ProjectCategory;
import com.muhaimintech.boilerplate.portfolio.model.ProjectImage;
import com.muhaimintech.boilerplate.portfolio.model.ProjectStatus;
import com.muhaimintech.boilerplate.portfolio.repository.ProjectRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final MediaService mediaService;

    public ProjectService(ProjectRepository projectRepository, MediaService mediaService) {
        this.projectRepository = projectRepository;
        this.mediaService = mediaService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProjectSummaryDto> listPublished(
            String category,
            String status,
            Boolean featured,
            String query,
            Pageable pageable
    ) {
        ProjectCategory cat = category != null && !category.isBlank() ? ProjectCategory.fromValue(category) : null;
        ProjectStatus st = status != null && !status.isBlank() ? ProjectStatus.fromValue(status) : null;
        String searchPattern = query != null && !query.isBlank()
                ? "%" + query.trim().toLowerCase(Locale.ROOT) + "%"
                : null;

        String prefix = mediaService.getPublicUrlPrefix();
        return PagedResponse.from(
                projectRepository.findPublishedFiltered(cat, st, featured, searchPattern, pageable)
                        .map(p -> ProjectSummaryDto.from(p, prefix))
        );
    }

    @Transactional(readOnly = true)
    public ProjectDetailDto getPublishedBySlug(String slug) {
        return findPublishedBySlugOptional(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));
    }

    @Transactional(readOnly = true)
    public Optional<ProjectDetailDto> findPublishedBySlugOptional(String slug) {
        if (slug == null || slug.isBlank()) {
            return Optional.empty();
        }
        String prefix = mediaService.getPublicUrlPrefix();
        return projectRepository.findBySlugAndPublishedTrue(slug.trim())
                .map(project -> ProjectDetailDto.from(project, prefix));
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProjectSummaryDto> listAllAdmin(Pageable pageable) {
        String prefix = mediaService.getPublicUrlPrefix();
        return PagedResponse.from(
                projectRepository.findAllBy(pageable).map(p -> ProjectSummaryDto.from(p, prefix))
        );
    }

    @Transactional(readOnly = true)
    public ProjectDetailDto getByIdAdmin(Long id) {
        Project project = findDetailedOrThrow(id);
        return ProjectDetailDto.from(project, mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public ProjectDetailDto createProject(ProjectRequestDto request) {
        List<Project> beforeOrdered = projectRepository.findAllByOrderByDisplayOrderAscIdAsc();
        Project project = new Project();
        applyFields(project, request, true);
        Project saved = projectRepository.saveAndFlush(project);
        applyGallery(saved, request.galleryImages(), request.coverMediaId());

        List<Project> compacted = DisplayOrderSequencer.insertAndCompact(
                beforeOrdered,
                saved,
                request.displayOrder(),
                Project::getDisplayOrder,
                Project::setDisplayOrder
        );
        projectRepository.saveAllAndFlush(compacted);
        return ProjectDetailDto.from(findDetailedOrThrow(saved.getId()), mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public ProjectDetailDto updateProject(Long id, ProjectRequestDto request) {
        List<Project> beforeOrdered = projectRepository.findAllByOrderByDisplayOrderAscIdAsc();
        int previousIndex = -1;
        for (int i = 0; i < beforeOrdered.size(); i++) {
            if (beforeOrdered.get(i).getId().equals(id)) {
                previousIndex = i;
                break;
            }
        }
        Project existing = findDetailedOrThrow(id);
        int previousOrder = existing.getDisplayOrder();

        applyFields(existing, request, false);

        if (request.galleryImages() != null) {
            existing.getImages().clear();
            projectRepository.saveAndFlush(existing);
            applyGallery(existing, request.galleryImages(), request.coverMediaId());
        } else if (request.coverMediaId() != null) {
            existing.setCoverMedia(mediaService.getAssetEntity(request.coverMediaId()));
        }

        List<Project> compacted = DisplayOrderSequencer.updateAndCompact(
                beforeOrdered,
                existing,
                previousOrder,
                previousIndex,
                request.displayOrder(),
                Project::getId,
                Project::getDisplayOrder,
                Project::setDisplayOrder
        );
        projectRepository.saveAllAndFlush(compacted);
        return ProjectDetailDto.from(findDetailedOrThrow(id), mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public ProjectSummaryDto setPublished(Long id, boolean published) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));
        project.setPublished(published);
        return ProjectSummaryDto.from(projectRepository.save(project), mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public ProjectDetailDto reorderGallery(Long id, List<Long> orderedMediaIds) {
        Project project = findDetailedOrThrow(id);
        if (project.getImages().size() != orderedMediaIds.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "orderedMediaIds must include all gallery images.");
        }

        Map<Long, ProjectImage> byMediaId = new HashMap<>();
        for (ProjectImage img : project.getImages()) {
            byMediaId.put(img.getMedia().getId(), img);
        }

        Set<Long> seen = new HashSet<>();
        for (int i = 0; i < orderedMediaIds.size(); i++) {
            Long mediaId = orderedMediaIds.get(i);
            if (!seen.add(mediaId) || !byMediaId.containsKey(mediaId)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or duplicate media ID: " + mediaId);
            }
            byMediaId.get(mediaId).setDisplayOrder(i);
        }

        projectRepository.saveAndFlush(project);
        return ProjectDetailDto.from(findDetailedOrThrow(id), mediaService.getPublicUrlPrefix());
    }

    @Transactional
    public void deleteProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));
        projectRepository.delete(project);
        projectRepository.flush();

        List<Project> remaining = projectRepository.findAllByOrderByDisplayOrderAscIdAsc();
        DisplayOrderSequencer.compactRemaining(remaining, Project::getDisplayOrder, Project::setDisplayOrder);
        projectRepository.saveAllAndFlush(remaining);
    }

    @Transactional
    public void normalizeDisplayOrders() {
        List<Project> ordered = projectRepository.findAllByOrderByDisplayOrderAscIdAsc();
        DisplayOrderSequencer.compactRemaining(ordered, Project::getDisplayOrder, Project::setDisplayOrder);
        projectRepository.saveAllAndFlush(ordered);
    }

    @Transactional(readOnly = true)
    public List<Project> listPublishedForSitemap() {
        return projectRepository.findAllByPublishedTrueOrderByDisplayOrderAscIdDesc();
    }

    private Project findDetailedOrThrow(Long id) {
        return projectRepository.findDetailedById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));
    }

    private void applyFields(Project project, ProjectRequestDto request, boolean isCreate) {
        String title = request.title().trim();
        String slug = resolveUniqueSlug(request.slug(), title, isCreate ? null : project.getId());

        project.setTitle(title);
        project.setSlug(slug);
        project.setCategory(ProjectCategory.fromValue(request.category()));
        project.setStatus(ProjectStatus.fromValue(request.status()));
        project.setLocation(request.location().trim());
        project.setAreaLabel(request.areaLabel() != null && !request.areaLabel().isBlank() ? request.areaLabel().trim() : null);
        project.setCompletionYear(request.completionYear());
        project.setSummary(request.summary().trim());
        project.setDescription(request.description() != null && !request.description().isBlank() ? request.description().trim() : null);
        project.setFeatured(request.featured());
        project.setPublished(request.published());
        project.setDisplayOrder(request.displayOrder());

        if (request.coverMediaId() != null) {
            project.setCoverMedia(mediaService.getAssetEntity(request.coverMediaId()));
        } else if (isCreate) {
            project.setCoverMedia(null);
        }
    }

    private void applyGallery(
            Project project,
            List<ProjectRequestDto.ProjectImageItemDto> items,
            Long explicitCoverMediaId
    ) {
        if (items == null || items.isEmpty()) {
            return;
        }
        Set<Long> seenMedia = new HashSet<>();
        MediaAsset firstMedia = null;
        for (int i = 0; i < items.size(); i++) {
            ProjectRequestDto.ProjectImageItemDto item = items.get(i);
            if (!seenMedia.add(item.mediaId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duplicate mediaId in galleryImages: " + item.mediaId());
            }
            MediaAsset asset = mediaService.getAssetEntity(item.mediaId());
            if (firstMedia == null) {
                firstMedia = asset;
            }
            ProjectImage pi = new ProjectImage();
            pi.setProject(project);
            pi.setMedia(asset);
            pi.setCaption(item.caption() != null && !item.caption().isBlank() ? item.caption().trim() : null);
            pi.setDisplayOrder(i);
            project.getImages().add(pi);
        }

        if (explicitCoverMediaId == null && project.getCoverMedia() == null && firstMedia != null) {
            project.setCoverMedia(firstMedia);
        }
    }

    private String resolveUniqueSlug(String requestedSlug, String title, Long currentProjectId) {
        boolean explicitSlug = requestedSlug != null && !requestedSlug.isBlank();
        String baseSlug = slugify(explicitSlug ? requestedSlug : title);
        if (baseSlug.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to derive a valid URL slug.");
        }

        if (explicitSlug) {
            projectRepository.findBySlugIgnoreCase(baseSlug)
                    .filter(other -> !other.getId().equals(currentProjectId))
                    .ifPresent(other -> {
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "Project slug already exists.");
                    });
            return baseSlug;
        }

        String candidate = baseSlug;
        int suffix = 2;
        while (true) {
            Optional<Project> existing = projectRepository.findBySlugIgnoreCase(candidate);
            if (existing.isEmpty() || existing.get().getId().equals(currentProjectId)) {
                return candidate;
            }
            candidate = baseSlug + "-" + suffix++;
        }
    }

    private String slugify(String raw) {
        return raw.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }
}
