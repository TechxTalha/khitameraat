package com.muhaimintech.boilerplate.content.repository;

import com.muhaimintech.boilerplate.content.model.PartnerBrand;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartnerBrandRepository extends JpaRepository<PartnerBrand, Long> {

    @EntityGraph(attributePaths = {"logoMedia"})
    @Query("""
            SELECT b FROM PartnerBrand b
            WHERE b.published = true
            ORDER BY b.displayOrder ASC, b.id ASC
            """)
    List<PartnerBrand> findPublished();

    @EntityGraph(attributePaths = {"logoMedia"})
    Page<PartnerBrand> findAllBy(Pageable pageable);

    @EntityGraph(attributePaths = {"logoMedia"})
    @Query("SELECT b FROM PartnerBrand b WHERE b.id = :id")
    Optional<PartnerBrand> findDetailedById(Long id);

    @EntityGraph(attributePaths = {"logoMedia"})
    List<PartnerBrand> findAllByOrderByDisplayOrderAscIdAsc();
}
