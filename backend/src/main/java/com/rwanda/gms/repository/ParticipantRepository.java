package com.rwanda.gms.repository;

import com.rwanda.gms.entity.Participant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ParticipantRepository extends JpaRepository<Participant, UUID> {
    Page<Participant> findByEvent_EventId(UUID eventId, Pageable pageable);
    Page<Participant> findByEvent_EventIdAndRsvpStatus(UUID eventId, Participant.RsvpStatus status, Pageable pageable);
    long countByEvent_EventId(UUID eventId);
}
