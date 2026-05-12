package com.rwanda.gms.repository;

import com.rwanda.gms.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    Page<Notification> findByOrganizer_OrganizerIdOrderByCreatedDateDesc(UUID organizerId, Pageable pageable);
    long countByOrganizer_OrganizerIdAndIsReadFalse(UUID organizerId);
}
