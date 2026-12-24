package com.muhaimintech.boilerplate.portfolio.repository;

import com.muhaimintech.boilerplate.portfolio.model.Project;
import com.muhaimintech.boilerplate.portfolio.model.ProjectCategory;
import com.muhaimintech.boilerplate.portfolio.model.ProjectStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    @EntityGraph(attributePaths = {"coverMedia"})
    @Query("""
            SELECT p FROM Project p
            WHERE p.published = true
              AND (:category IS NULL OR p.category = :category)
              AND (:status IS NULL OR p.status = :status)
              AND (:featured IS NULL OR p.featured = :featured)
              AND (:search IS NULL OR LOWER(p.title) LIKE :search OR LOWER(p.location) LIKE :search)
            """)
    Page<Project> findPublishedFiltered(
            @Param("category") ProjectCategory category,
            @Param("status") ProjectStatus status,
            @Param("featured") Boolean featured,
            @Param("search") String searchPattern,
            Pageable pageable
    );

    @EntityGraph(attributePaths = {"coverMedia"})
    Page<Project> findAllBy(Pageable pageable);

    @EntityGraph(attributePaths = {"coverMedia", "images", "images.media"})
    Optional<Project> findBySlugAndPublishedTrue(String slug);

    @EntityGraph(attributePaths = {"coverMedia", "images", "images.media"})
    @Query("SELECT p FROM Project p WHERE p.id = :id")
    Optional<Project> findDetailedById(@Param("id") Long id);

    Optional<Project> findBySlugIgnoreCase(String slug);

    boolean existsBySlugIgnoreCase(String slug);

    List<Project> findAllByPublishedTrueOrderByDisplayOrderAscIdDesc();

    List<Project> findAllByOrderByDisplayOrderAscIdAsc();
}
