package com.rwanda.gms.dto;

import com.rwanda.gms.entity.Task;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public class TaskDto {

    public static class CreateRequest {
        @NotBlank private String title;
        private String description;
        private UUID eventId;
        private UUID assignedTo;
        private LocalDate dueDate;
        private Task.Priority priority = Task.Priority.MEDIUM;
        private BigDecimal estimatedHours;

        public String getTitle() { return title; }
        public String getDescription() { return description; }
        public UUID getEventId() { return eventId; }
        public UUID getAssignedTo() { return assignedTo; }
        public LocalDate getDueDate() { return dueDate; }
        public Task.Priority getPriority() { return priority; }
        public BigDecimal getEstimatedHours() { return estimatedHours; }

        public void setTitle(String v) { this.title = v; }
        public void setDescription(String v) { this.description = v; }
        public void setEventId(UUID v) { this.eventId = v; }
        public void setAssignedTo(UUID v) { this.assignedTo = v; }
        public void setDueDate(LocalDate v) { this.dueDate = v; }
        public void setPriority(Task.Priority v) { this.priority = v; }
        public void setEstimatedHours(BigDecimal v) { this.estimatedHours = v; }
    }

    public static class Response {
        private UUID taskId;
        private String title;
        private String description;
        private UUID eventId;
        private String eventName;
        private UUID assignedTo;
        private String assignedToName;
        private LocalDate dueDate;
        private Task.Priority priority;
        private Task.Status status;
        private BigDecimal estimatedHours;
        private LocalDateTime createdDate;

        public UUID getTaskId() { return taskId; }
        public String getTitle() { return title; }
        public String getDescription() { return description; }
        public UUID getEventId() { return eventId; }
        public String getEventName() { return eventName; }
        public UUID getAssignedTo() { return assignedTo; }
        public String getAssignedToName() { return assignedToName; }
        public LocalDate getDueDate() { return dueDate; }
        public Task.Priority getPriority() { return priority; }
        public Task.Status getStatus() { return status; }
        public BigDecimal getEstimatedHours() { return estimatedHours; }
        public LocalDateTime getCreatedDate() { return createdDate; }

        public static Response from(Task t) {
            Response r = new Response();
            r.taskId = t.getTaskId();
            r.title = t.getTitle();
            r.description = t.getDescription();
            r.eventId = t.getEvent() != null ? t.getEvent().getEventId() : null;
            r.eventName = t.getEvent() != null ? t.getEvent().getEventName() : null;
            r.assignedTo = t.getAssignedTo() != null ? t.getAssignedTo().getOrganizerId() : null;
            r.assignedToName = t.getAssignedTo() != null ? t.getAssignedTo().getName() : null;
            r.dueDate = t.getDueDate();
            r.priority = t.getPriority();
            r.status = t.getStatus();
            r.estimatedHours = t.getEstimatedHours();
            r.createdDate = t.getCreatedDate();
            return r;
        }
    }
}
