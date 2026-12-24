package com.muhaimintech.boilerplate.content.repository;

import com.muhaimintech.boilerplate.content.model.TeamMember;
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
public interface TeamMemberRepository extends JpaRepository<TeamMember, Long> {

    @EntityGraph(attributePaths = {"photoMedia"})
    @Query("""
            SELECT t FROM TeamMember t
            WHERE t.published = true
              AND (:department IS NULL OR LOWER(t.department) = LOWER(:department))
            ORDER BY t.displayOrder ASC, t.id ASC
            """)
    List<TeamMember> findPublished(@Param("department") String department);

    @EntityGraph(attributePaths = {"photoMedia"})
    Page<TeamMember> findAllBy(Pageable pageable);

    @EntityGraph(attributePaths = {"photoMedia"})
    @Query("SELECT t FROM TeamMember t WHERE t.id = :id")
    Optional<TeamMember> findDetailedById(@Param("id") Long id);

    boolean existsByDepartmentIgnoreCase(String department);

    List<TeamMember> findAllByOrderByDisplayOrderAscIdAsc();
}
