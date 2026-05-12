package com.rwanda.gms.repository;

import com.rwanda.gms.entity.OrganizerUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface OrganizerUserRepository extends JpaRepository<OrganizerUser, UUID> {
    Optional<OrganizerUser> findByEmail(String email);
    boolean existsByEmail(String email);
}
