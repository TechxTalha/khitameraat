package com.muhaimintech.boilerplate.ai.repository;

import com.muhaimintech.boilerplate.ai.model.AiChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AiChatMessageRepository extends JpaRepository<AiChatMessage, Long> {

    List<AiChatMessage> findAllBySessionIdOrderByCreatedAtAscIdAsc(Long sessionId);
}
