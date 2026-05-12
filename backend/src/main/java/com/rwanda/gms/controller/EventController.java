package com.rwanda.gms.controller;

import com.rwanda.gms.dto.EventDto;
import com.rwanda.gms.entity.OrganizerUser;
import com.rwanda.gms.service.EventService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    public ResponseEntity<EventDto.Response> create(@Valid @RequestBody EventDto.CreateRequest request,
                                                     @AuthenticationPrincipal OrganizerUser user) {
        return ResponseEntity.ok(eventService.create(request, user));
    }

    @GetMapping
    public ResponseEntity<Page<EventDto.Response>> getAll(Pageable pageable) {
        return ResponseEntity.ok(eventService.getAll(pageable));
    }

    @GetMapping("/{eventId}")
    public ResponseEntity<EventDto.Response> getById(@PathVariable UUID eventId) {
        return ResponseEntity.ok(eventService.getById(eventId));
    }

    @PutMapping("/{eventId}")
    public ResponseEntity<EventDto.Response> update(@PathVariable UUID eventId,
                                                     @Valid @RequestBody EventDto.CreateRequest request) {
        return ResponseEntity.ok(eventService.update(eventId, request));
    }

    @DeleteMapping("/{eventId}")
    public ResponseEntity<Void> delete(@PathVariable UUID eventId) {
        eventService.delete(eventId);
        return ResponseEntity.noContent().build();
    }
}
