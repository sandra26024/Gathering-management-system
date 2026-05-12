package com.rwanda.gms.dto;

import com.rwanda.gms.entity.Participant;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class ParticipantDto {

    public static class CreateRequest {
        @NotNull private UUID eventId;
        @NotBlank private String name;
        @Email private String email;
        private String phone;
        private Participant.RsvpStatus rsvpStatus = Participant.RsvpStatus.PENDING;
        private BigDecimal contributionAmount;
        private String dietaryRestrictions;
        private String notes;
        private String tags;

        public UUID getEventId() { return eventId; }
        public String getName() { return name; }
        public String getEmail() { return email; }
        public String getPhone() { return phone; }
        public Participant.RsvpStatus getRsvpStatus() { return rsvpStatus; }
        public BigDecimal getContributionAmount() { return contributionAmount; }
        public String getDietaryRestrictions() { return dietaryRestrictions; }
        public String getNotes() { return notes; }
        public String getTags() { return tags; }

        public void setEventId(UUID v) { this.eventId = v; }
        public void setName(String v) { this.name = v; }
        public void setEmail(String v) { this.email = v; }
        public void setPhone(String v) { this.phone = v; }
        public void setRsvpStatus(Participant.RsvpStatus v) { this.rsvpStatus = v; }
        public void setContributionAmount(BigDecimal v) { this.contributionAmount = v; }
        public void setDietaryRestrictions(String v) { this.dietaryRestrictions = v; }
        public void setNotes(String v) { this.notes = v; }
        public void setTags(String v) { this.tags = v; }
    }

    public static class Response {
        private UUID participantId;
        private UUID eventId;
        private String eventName;
        private String name;
        private String email;
        private String phone;
        private Participant.RsvpStatus rsvpStatus;
        private boolean checkinStatus;
        private LocalDateTime checkinTime;
        private BigDecimal contributionAmount;
        private String dietaryRestrictions;
        private String notes;
        private String tags;
        private LocalDateTime addedDate;

        public UUID getParticipantId() { return participantId; }
        public UUID getEventId() { return eventId; }
        public String getEventName() { return eventName; }
        public String getName() { return name; }
        public String getEmail() { return email; }
        public String getPhone() { return phone; }
        public Participant.RsvpStatus getRsvpStatus() { return rsvpStatus; }
        public boolean isCheckinStatus() { return checkinStatus; }
        public LocalDateTime getCheckinTime() { return checkinTime; }
        public BigDecimal getContributionAmount() { return contributionAmount; }
        public String getDietaryRestrictions() { return dietaryRestrictions; }
        public String getNotes() { return notes; }
        public String getTags() { return tags; }
        public LocalDateTime getAddedDate() { return addedDate; }

        public static Response from(Participant p) {
            Response r = new Response();
            r.participantId = p.getParticipantId();
            r.eventId = p.getEvent().getEventId();
            r.eventName = p.getEvent().getEventName();
            r.name = p.getName();
            r.email = p.getEmail();
            r.phone = p.getPhone();
            r.rsvpStatus = p.getRsvpStatus();
            r.checkinStatus = p.isCheckinStatus();
            r.checkinTime = p.getCheckinTime();
            r.contributionAmount = p.getContributionAmount();
            r.dietaryRestrictions = p.getDietaryRestrictions();
            r.notes = p.getNotes();
            r.tags = p.getTags();
            r.addedDate = p.getAddedDate();
            return r;
        }
    }
}
