package com.rwanda.gms.dto;

import com.rwanda.gms.entity.Event;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class EventDto {

    public static class CreateRequest {
        @NotBlank private String eventName;
        private String description;
        @NotNull private LocalDateTime eventDate;
        private LocalDateTime eventEndDate;
        private String venue;
        private Event.Category category;
        @NotNull private BigDecimal budgetAllocated;
        private Event.Visibility visibility = Event.Visibility.PRIVATE;

        public String getEventName() { return eventName; }
        public String getDescription() { return description; }
        public LocalDateTime getEventDate() { return eventDate; }
        public LocalDateTime getEventEndDate() { return eventEndDate; }
        public String getVenue() { return venue; }
        public Event.Category getCategory() { return category; }
        public BigDecimal getBudgetAllocated() { return budgetAllocated; }
        public Event.Visibility getVisibility() { return visibility; }

        public void setEventName(String v) { this.eventName = v; }
        public void setDescription(String v) { this.description = v; }
        public void setEventDate(LocalDateTime v) { this.eventDate = v; }
        public void setEventEndDate(LocalDateTime v) { this.eventEndDate = v; }
        public void setVenue(String v) { this.venue = v; }
        public void setCategory(Event.Category v) { this.category = v; }
        public void setBudgetAllocated(BigDecimal v) { this.budgetAllocated = v; }
        public void setVisibility(Event.Visibility v) { this.visibility = v; }
    }

    public static class Response {
        private UUID eventId;
        private String eventName;
        private String description;
        private LocalDateTime eventDate;
        private LocalDateTime eventEndDate;
        private String venue;
        private Event.Category category;
        private BigDecimal budgetAllocated;
        private BigDecimal currentExpenses;
        private BigDecimal remainingBudget;
        private Event.Status status;
        private Event.Visibility visibility;
        private String bannerUrl;
        private LocalDateTime createdDate;

        public UUID getEventId() { return eventId; }
        public String getEventName() { return eventName; }
        public String getDescription() { return description; }
        public LocalDateTime getEventDate() { return eventDate; }
        public LocalDateTime getEventEndDate() { return eventEndDate; }
        public String getVenue() { return venue; }
        public Event.Category getCategory() { return category; }
        public BigDecimal getBudgetAllocated() { return budgetAllocated; }
        public BigDecimal getCurrentExpenses() { return currentExpenses; }
        public BigDecimal getRemainingBudget() { return remainingBudget; }
        public Event.Status getStatus() { return status; }
        public Event.Visibility getVisibility() { return visibility; }
        public String getBannerUrl() { return bannerUrl; }
        public LocalDateTime getCreatedDate() { return createdDate; }

        public static Response from(Event event) {
            Response r = new Response();
            r.eventId = event.getEventId();
            r.eventName = event.getEventName();
            r.description = event.getDescription();
            r.eventDate = event.getEventDate();
            r.eventEndDate = event.getEventEndDate();
            r.venue = event.getVenue();
            r.category = event.getCategory();
            r.budgetAllocated = event.getBudgetAllocated();
            r.currentExpenses = event.getCurrentExpenses();
            r.remainingBudget = event.getBudgetAllocated().subtract(event.getCurrentExpenses());
            r.status = event.getStatus();
            r.visibility = event.getVisibility();
            r.bannerUrl = event.getBannerUrl();
            r.createdDate = event.getCreatedDate();
            return r;
        }
    }
}
