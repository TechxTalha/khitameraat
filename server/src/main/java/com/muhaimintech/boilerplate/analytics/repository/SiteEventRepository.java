package com.muhaimintech.boilerplate.analytics.repository;

import com.muhaimintech.boilerplate.analytics.model.SiteEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface SiteEventRepository extends JpaRepository<SiteEvent, Long> {
    List<SiteEvent> findAllByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(Instant since);
}
