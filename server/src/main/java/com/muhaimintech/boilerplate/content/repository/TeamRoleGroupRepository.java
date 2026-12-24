package com.muhaimintech.boilerplate.content.repository;

import com.muhaimintech.boilerplate.content.model.TeamRoleGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRoleGroupRepository extends JpaRepository<TeamRoleGroup, Long> {

    List<TeamRoleGroup> findAllByOrderByDisplayOrderAscIdAsc();

    Optional<TeamRoleGroup> findByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCase(String code);
}
