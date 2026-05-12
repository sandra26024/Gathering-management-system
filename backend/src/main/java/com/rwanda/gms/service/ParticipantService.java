package com.rwanda.gms.service;

import com.rwanda.gms.dto.ParticipantDto;
import com.rwanda.gms.entity.Event;
import com.rwanda.gms.entity.Participant;
import com.rwanda.gms.repository.EventRepository;
import com.rwanda.gms.repository.ParticipantRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class ParticipantService {

    private final ParticipantRepository participantRepository;
    private final EventRepository eventRepository;

    public ParticipantService(ParticipantRepository participantRepository, EventRepository eventRepository) {
        this.participantRepository = participantRepository;
        this.eventRepository = eventRepository;
    }

    public ParticipantDto.Response create(ParticipantDto.CreateRequest request) {
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        Participant participant = Participant.builder()
                .event(event)
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .rsvpStatus(request.getRsvpStatus())
                .contributionAmount(request.getContributionAmount())
                .dietaryRestrictions(request.getDietaryRestrictions())
                .notes(request.getNotes())
                .tags(request.getTags())
                .build();
        return ParticipantDto.Response.from(participantRepository.save(participant));
    }

    public Page<ParticipantDto.Response> getByEvent(UUID eventId, Pageable pageable) {
        return participantRepository.findByEvent_EventId(eventId, pageable).map(ParticipantDto.Response::from);
    }

    public ParticipantDto.Response getById(UUID participantId) {
        return ParticipantDto.Response.from(findById(participantId));
    }

    @Transactional
    public ParticipantDto.Response updateRsvp(UUID participantId, Participant.RsvpStatus status) {
        Participant participant = findById(participantId);
        participant.setRsvpStatus(status);
        return ParticipantDto.Response.from(participantRepository.save(participant));
    }

    @Transactional
    public ParticipantDto.Response checkIn(UUID participantId) {
        Participant participant = findById(participantId);
        participant.setCheckinStatus(true);
        participant.setCheckinTime(LocalDateTime.now());
        return ParticipantDto.Response.from(participantRepository.save(participant));
    }

    public void delete(UUID participantId) {
        participantRepository.delete(findById(participantId));
    }

    private Participant findById(UUID participantId) {
        return participantRepository.findById(participantId)
                .orElseThrow(() -> new IllegalArgumentException("Participant not found: " + participantId));
    }
}
