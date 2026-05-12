package com.rwanda.gms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "participants")
public class Participant {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "participant_id")
    private UUID participantId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 150)
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(name = "rsvp_status", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private RsvpStatus rsvpStatus = RsvpStatus.PENDING;

    @Column(name = "checkin_status", nullable = false)
    private boolean checkinStatus = false;

    @Column(name = "checkin_time")
    private LocalDateTime checkinTime;

    @Column(name = "contribution_amount", precision = 15, scale = 2)
    private BigDecimal contributionAmount = BigDecimal.ZERO;

    @Column(name = "dietary_restrictions", columnDefinition = "TEXT")
    private String dietaryRestrictions;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(length = 200)
    private String tags;

    @Column(name = "added_date", nullable = false, updatable = false)
    private LocalDateTime addedDate = LocalDateTime.now();

    // Getters
    public UUID getParticipantId() { return participantId; }
    public Event getEvent() { return event; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public RsvpStatus getRsvpStatus() { return rsvpStatus; }
    public boolean isCheckinStatus() { return checkinStatus; }
    public LocalDateTime getCheckinTime() { return checkinTime; }
    public BigDecimal getContributionAmount() { return contributionAmount; }
    public String getDietaryRestrictions() { return dietaryRestrictions; }
    public String getNotes() { return notes; }
    public String getTags() { return tags; }
    public LocalDateTime getAddedDate() { return addedDate; }

    // Setters
    public void setEvent(Event event) { this.event = event; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setRsvpStatus(RsvpStatus rsvpStatus) { this.rsvpStatus = rsvpStatus; }
    public void setCheckinStatus(boolean checkinStatus) { this.checkinStatus = checkinStatus; }
    public void setCheckinTime(LocalDateTime checkinTime) { this.checkinTime = checkinTime; }
    public void setContributionAmount(BigDecimal contributionAmount) { this.contributionAmount = contributionAmount; }
    public void setDietaryRestrictions(String dietaryRestrictions) { this.dietaryRestrictions = dietaryRestrictions; }
    public void setNotes(String notes) { this.notes = notes; }
    public void setTags(String tags) { this.tags = tags; }

    // Builder
    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final Participant p = new Participant();
        public Builder event(Event v) { p.event = v; return this; }
        public Builder name(String v) { p.name = v; return this; }
        public Builder email(String v) { p.email = v; return this; }
        public Builder phone(String v) { p.phone = v; return this; }
        public Builder rsvpStatus(RsvpStatus v) { p.rsvpStatus = v; return this; }
        public Builder contributionAmount(BigDecimal v) { p.contributionAmount = v; return this; }
        public Builder dietaryRestrictions(String v) { p.dietaryRestrictions = v; return this; }
        public Builder notes(String v) { p.notes = v; return this; }
        public Builder tags(String v) { p.tags = v; return this; }
        public Participant build() { return p; }
    }

    public enum RsvpStatus { PENDING, CONFIRMED, DECLINED }
}
