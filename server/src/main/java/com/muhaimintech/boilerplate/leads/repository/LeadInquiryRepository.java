package com.muhaimintech.boilerplate.leads.repository;

import com.muhaimintech.boilerplate.leads.model.LeadInquiry;
import com.muhaimintech.boilerplate.leads.model.LeadStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LeadInquiryRepository extends JpaRepository<LeadInquiry, Long> {
    Page<LeadInquiry> findAllByStatus(LeadStatus status, Pageable pageable);
}
