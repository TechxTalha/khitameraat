package com.muhaimintech.boilerplate.content.repository;

import com.muhaimintech.boilerplate.content.model.Testimonial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TestimonialRepository extends JpaRepository<Testimonial, Long> {

    @Query("""
            SELECT t FROM Testimonial t
            WHERE t.published = true
              AND (:featured IS NULL OR t.featured = :featured)
            ORDER BY t.displayOrder ASC, t.id ASC
            """)
    List<Testimonial> findPublished(@Param("featured") Boolean featured);

    List<Testimonial> findAllByOrderByDisplayOrderAscIdAsc();
}
