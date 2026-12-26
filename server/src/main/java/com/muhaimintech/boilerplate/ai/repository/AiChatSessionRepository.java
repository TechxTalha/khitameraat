package com.muhaimintech.boilerplate.ai.repository;

import com.muhaimintech.boilerplate.ai.model.AiChatSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AiChatSessionRepository extends JpaRepository<AiChatSession, Long> {

    Optional<AiChatSession> findBySessionUuid(String sessionUuid);

    Page<AiChatSession> findAllByOrderByUpdatedAtDesc(Pageable pageable);
}
