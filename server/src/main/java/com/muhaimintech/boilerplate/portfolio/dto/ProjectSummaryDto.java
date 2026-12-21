package com.muhaimintech.boilerplate.portfolio.dto;

import com.muhaimintech.boilerplate.media.dto.MediaAssetResponseDto;
import com.muhaimintech.boilerplate.portfolio.model.Project;
import com.muhaimintech.boilerplate.portfolio.model.ProjectCategory;
import com.muhaimintech.boilerplate.portfolio.model.ProjectImage;
import com.muhaimintech.boilerplate.portfolio.model.ProjectStatus;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

public record ProjectSummaryDto(
        Long id,
        String title,
        String slug,
        ProjectCategory category,
        ProjectStatus status,
        String location,
        String areaLabel,
        Integer completionYear,
        String summary,
        MediaAssetResponseDto coverImage,
        boolean featured,
        boolean published,
        int displayOrder,
        Instant updatedAt
) {
    public static ProjectSummaryDto from(Project project, String publicUrlPrefix) {
        MediaAssetResponseDto cover = project.getCoverMedia() == null
                ? null
                : MediaAssetResponseDto.from(project.getCoverMedia(), publicUrlPrefix);
        return new ProjectSummaryDto(
                project.getId(),
                project.getTitle(),
                project.getSlug(),
                project.getCategory(),
                project.getStatus(),
                project.getLocation(),
                project.getAreaLabel(),
                project.getCompletionYear(),
                project.getSummary(),
                cover,
                project.isFeatured(),
                project.isPublished(),
                project.getDisplayOrder(),
                project.getUpdatedAt()
        );
    }

    public record GalleryItemDto(
            Long id,
            int displayOrder,
            String caption,
            MediaAssetResponseDto media
    ) {
    }

    public record ProjectDetailDto(
            Long id,
            String title,
            String slug,
            ProjectCategory category,
            ProjectStatus status,
            String location,
            String areaLabel,
            Integer completionYear,
            String summary,
            String description,
            MediaAssetResponseDto coverImage,
            List<GalleryItemDto> gallery,
            boolean featured,
            boolean published,
            int displayOrder,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static ProjectDetailDto from(Project project, String publicUrlPrefix) {
            MediaAssetResponseDto cover = project.getCoverMedia() == null
                    ? null
                    : MediaAssetResponseDto.from(project.getCoverMedia(), publicUrlPrefix);
            List<GalleryItemDto> gallery = project.getImages() == null
                    ? List.of()
                    : project.getImages().stream()
                    .sorted(Comparator.comparingInt(ProjectImage::getDisplayOrder)
                            .thenComparing(ProjectImage::getId, Comparator.nullsLast(Long::compareTo)))
                    .map(img -> new GalleryItemDto(
                            img.getId(),
                            img.getDisplayOrder(),
                            img.getCaption(),
                            MediaAssetResponseDto.from(img.getMedia(), publicUrlPrefix)
                    ))
                    .toList();

            return new ProjectDetailDto(
                    project.getId(),
                    project.getTitle(),
                    project.getSlug(),
                    project.getCategory(),
                    project.getStatus(),
                    project.getLocation(),
                    project.getAreaLabel(),
                    project.getCompletionYear(),
                    project.getSummary(),
                    project.getDescription(),
                    cover,
                    gallery,
                    project.isFeatured(),
                    project.isPublished(),
                    project.getDisplayOrder(),
                    project.getCreatedAt(),
                    project.getUpdatedAt()
            );
        }
    }
}
