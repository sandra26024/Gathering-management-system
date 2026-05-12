package com.rwanda.gms.controller;

import com.rwanda.gms.dto.ParticipantDto;
import com.rwanda.gms.entity.Participant;
import com.rwanda.gms.service.ParticipantService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/participants")
public class ParticipantController {

    private final ParticipantService participantService;

    public ParticipantController(ParticipantService participantService) {
        this.participantService = participantService;
    }

    @PostMapping
    public ResponseEntity<ParticipantDto.Response> create(@Valid @RequestBody ParticipantDto.CreateRequest request) {
        return ResponseEntity.ok(participantService.create(request));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<Page<ParticipantDto.Response>> getByEvent(@PathVariable UUID eventId, Pageable pageable) {
        return ResponseEntity.ok(participantService.getByEvent(eventId, pageable));
    }

    @GetMapping("/{participantId}")
    public ResponseEntity<ParticipantDto.Response> getById(@PathVariable UUID participantId) {
        return ResponseEntity.ok(participantService.getById(participantId));
    }

    @PutMapping("/{participantId}/rsvp")
    public ResponseEntity<ParticipantDto.Response> updateRsvp(@PathVariable UUID participantId,
                                                               @RequestParam Participant.RsvpStatus status) {
        return ResponseEntity.ok(participantService.updateRsvp(participantId, status));
    }

    @PostMapping("/{participantId}/check-in")
    public ResponseEntity<ParticipantDto.Response> checkIn(@PathVariable UUID participantId) {
        return ResponseEntity.ok(participantService.checkIn(participantId));
    }

    @DeleteMapping("/{participantId}")
    public ResponseEntity<Void> delete(@PathVariable UUID participantId) {
        participantService.delete(participantId);
        return ResponseEntity.noContent().build();
    }
}
