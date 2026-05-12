package com.rwanda.gms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "events")
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "event_id")
    private UUID eventId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organizer_id", nullable = false)
    private OrganizerUser organizer;

    @Column(name = "event_name", nullable = false, length = 200)
    private String eventName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "event_date", nullable = false)
    private LocalDateTime eventDate;

    @Column(name = "event_end_date")
    private LocalDateTime eventEndDate;

    @Column(length = 200)
    private String venue;

    @Column(length = 50)
    @Enumerated(EnumType.STRING)
    private Category category;

    @Column(name = "budget_allocated", nullable = false, precision = 15, scale = 2)
    private BigDecimal budgetAllocated = BigDecimal.ZERO;

    @Column(name = "current_expenses", nullable = false, precision = 15, scale = 2)
    private BigDecimal currentExpenses = BigDecimal.ZERO;

    @Column(nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Status status = Status.PLANNING;

    @Column(nullable = false, length = 10)
    @Enumerated(EnumType.STRING)
    private Visibility visibility = Visibility.PRIVATE;

    @Column(name = "banner_url", length = 500)
    private String bannerUrl;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();

    @Column(name = "updated_date")
    private LocalDateTime updatedDate;

    @PreUpdate
    public void preUpdate() { this.updatedDate = LocalDateTime.now(); }

    // Getters
    public UUID getEventId() { return eventId; }
    public OrganizerUser getOrganizer() { return organizer; }
    public String getEventName() { return eventName; }
    public String getDescription() { return description; }
    public LocalDateTime getEventDate() { return eventDate; }
    public LocalDateTime getEventEndDate() { return eventEndDate; }
    public String getVenue() { return venue; }
    public Category getCategory() { return category; }
    public BigDecimal getBudgetAllocated() { return budgetAllocated; }
    public BigDecimal getCurrentExpenses() { return currentExpenses; }
    public Status getStatus() { return status; }
    public Visibility getVisibility() { return visibility; }
    public String getBannerUrl() { return bannerUrl; }
    public LocalDateTime getCreatedDate() { return createdDate; }
    public LocalDateTime getUpdatedDate() { return updatedDate; }

    // Setters
    public void setEventId(UUID eventId) { this.eventId = eventId; }
    public void setOrganizer(OrganizerUser organizer) { this.organizer = organizer; }
    public void setEventName(String eventName) { this.eventName = eventName; }
    public void setDescription(String description) { this.description = description; }
    public void setEventDate(LocalDateTime eventDate) { this.eventDate = eventDate; }
    public void setEventEndDate(LocalDateTime eventEndDate) { this.eventEndDate = eventEndDate; }
    public void setVenue(String venue) { this.venue = venue; }
    public void setCategory(Category category) { this.category = category; }
    public void setBudgetAllocated(BigDecimal budgetAllocated) { this.budgetAllocated = budgetAllocated; }
    public void setCurrentExpenses(BigDecimal currentExpenses) { this.currentExpenses = currentExpenses; }
    public void setStatus(Status status) { this.status = status; }
    public void setVisibility(Visibility visibility) { this.visibility = visibility; }
    public void setBannerUrl(String bannerUrl) { this.bannerUrl = bannerUrl; }

    // Builder
    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final Event e = new Event();
        public Builder organizer(OrganizerUser v) { e.organizer = v; return this; }
        public Builder eventName(String v) { e.eventName = v; return this; }
        public Builder description(String v) { e.description = v; return this; }
        public Builder eventDate(LocalDateTime v) { e.eventDate = v; return this; }
        public Builder eventEndDate(LocalDateTime v) { e.eventEndDate = v; return this; }
        public Builder venue(String v) { e.venue = v; return this; }
        public Builder category(Category v) { e.category = v; return this; }
        public Builder budgetAllocated(BigDecimal v) { e.budgetAllocated = v; return this; }
        public Builder visibility(Visibility v) { e.visibility = v; return this; }
        public Builder status(Status v) { e.status = v; return this; }
        public Event build() { return e; }
    }

    public enum Status { PLANNING, ACTIVE, COMPLETED, CANCELLED }
    public enum Visibility { PUBLIC, PRIVATE }
    public enum Category { WEDDING, CONFERENCE, WORKSHOP, CONCERT, SPORTS, CULTURAL, CORPORATE, RELIGIOUS, COMMUNITY_GATHERING, IMIHIGO, OTHER }
}
