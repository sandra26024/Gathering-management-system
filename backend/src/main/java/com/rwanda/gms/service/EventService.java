package com.rwanda.gms.service;

import com.rwanda.gms.dto.EventDto;
import com.rwanda.gms.entity.Event;
import com.rwanda.gms.entity.OrganizerUser;
import com.rwanda.gms.repository.EventRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    public EventDto.Response create(EventDto.CreateRequest request, OrganizerUser organizer) {
        Event event = Event.builder()
                .organizer(organizer)
                .eventName(request.getEventName())
                .description(request.getDescription())
                .eventDate(request.getEventDate())
                .eventEndDate(request.getEventEndDate())
                .venue(request.getVenue())
                .category(request.getCategory())
                .budgetAllocated(request.getBudgetAllocated())
                .visibility(request.getVisibility())
                .status(Event.Status.PLANNING)
                .build();
        return EventDto.Response.from(eventRepository.save(event));
    }

    public Page<EventDto.Response> getAll(Pageable pageable) {
        return eventRepository.findAll(pageable).map(EventDto.Response::from);
    }

    public EventDto.Response getById(UUID eventId) {
        return EventDto.Response.from(findById(eventId));
    }

    public EventDto.Response update(UUID eventId, EventDto.CreateRequest request) {
        Event event = findById(eventId);
        event.setEventName(request.getEventName());
        event.setDescription(request.getDescription());
        event.setEventDate(request.getEventDate());
        event.setEventEndDate(request.getEventEndDate());
        event.setVenue(request.getVenue());
        event.setCategory(request.getCategory());
        event.setBudgetAllocated(request.getBudgetAllocated());
        event.setVisibility(request.getVisibility());
        return EventDto.Response.from(eventRepository.save(event));
    }

    public void delete(UUID eventId) {
        eventRepository.delete(findById(eventId));
    }

    private Event findById(UUID eventId) {
        return eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found: " + eventId));
    }
}
