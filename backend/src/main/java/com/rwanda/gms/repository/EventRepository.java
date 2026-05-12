package com.rwanda.gms.repository;

import com.rwanda.gms.entity.Event;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface EventRepository extends JpaRepository<Event, UUID> {
    Page<Event> findByOrganizer_OrganizerId(UUID organizerId, Pageable pageable);
    Page<Event> findByOrganizer_OrganizerIdAndStatus(UUID organizerId, Event.Status status, Pageable pageable);
    List<Event> findByOrganizer_OrganizerIdAndStatus(UUID organizerId, Event.Status status);

    @Query("SELECT e FROM Event e WHERE e.organizer.organizerId = :organizerId AND LOWER(e.eventName) LIKE LOWER(CONCAT('%', :name, '%'))")
    Page<Event> searchByName(UUID organizerId, String name, Pageable pageable);
}
