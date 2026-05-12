package com.rwanda.gms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "task_id")
    private UUID taskId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organizer_id")
    private OrganizerUser organizer;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    private OrganizerUser assignedTo;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(nullable = false, length = 10)
    @Enumerated(EnumType.STRING)
    private Priority priority = Priority.MEDIUM;

    @Column(nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Status status = Status.TODO;

    @Column(name = "estimated_hours", precision = 5, scale = 1)
    private BigDecimal estimatedHours;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();

    @Column(name = "updated_date")
    private LocalDateTime updatedDate;

    @PreUpdate
    public void preUpdate() { this.updatedDate = LocalDateTime.now(); }

    // Getters
    public UUID getTaskId() { return taskId; }
    public Event getEvent() { return event; }
    public OrganizerUser getOrganizer() { return organizer; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public OrganizerUser getAssignedTo() { return assignedTo; }
    public LocalDate getDueDate() { return dueDate; }
    public Priority getPriority() { return priority; }
    public Status getStatus() { return status; }
    public BigDecimal getEstimatedHours() { return estimatedHours; }
    public LocalDateTime getCreatedDate() { return createdDate; }
    public LocalDateTime getUpdatedDate() { return updatedDate; }

    // Setters
    public void setEvent(Event event) { this.event = event; }
    public void setOrganizer(OrganizerUser organizer) { this.organizer = organizer; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setAssignedTo(OrganizerUser assignedTo) { this.assignedTo = assignedTo; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public void setPriority(Priority priority) { this.priority = priority; }
    public void setStatus(Status status) { this.status = status; }
    public void setEstimatedHours(BigDecimal estimatedHours) { this.estimatedHours = estimatedHours; }

    // Builder
    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final Task t = new Task();
        public Builder event(Event v) { t.event = v; return this; }
        public Builder organizer(OrganizerUser v) { t.organizer = v; return this; }
        public Builder title(String v) { t.title = v; return this; }
        public Builder description(String v) { t.description = v; return this; }
        public Builder assignedTo(OrganizerUser v) { t.assignedTo = v; return this; }
        public Builder dueDate(LocalDate v) { t.dueDate = v; return this; }
        public Builder priority(Priority v) { t.priority = v; return this; }
        public Builder status(Status v) { t.status = v; return this; }
        public Builder estimatedHours(BigDecimal v) { t.estimatedHours = v; return this; }
        public Task build() { return t; }
    }

    public enum Priority { HIGH, MEDIUM, LOW }
    public enum Status { TODO, IN_PROGRESS, DONE }
}
