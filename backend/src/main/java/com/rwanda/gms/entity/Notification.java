package com.rwanda.gms.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "notification_id")
    private UUID notificationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organizer_id", nullable = false)
    private OrganizerUser organizer;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(length = 30)
    @Enumerated(EnumType.STRING)
    private NotificationType type;

    @Column(name = "is_read", nullable = false)
    private boolean isRead = false;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();

    // Getters
    public UUID getNotificationId() { return notificationId; }
    public OrganizerUser getOrganizer() { return organizer; }
    public String getTitle() { return title; }
    public String getMessage() { return message; }
    public NotificationType getType() { return type; }
    public boolean isRead() { return isRead; }
    public LocalDateTime getCreatedDate() { return createdDate; }

    // Setters
    public void setOrganizer(OrganizerUser organizer) { this.organizer = organizer; }
    public void setTitle(String title) { this.title = title; }
    public void setMessage(String message) { this.message = message; }
    public void setType(NotificationType type) { this.type = type; }
    public void setRead(boolean isRead) { this.isRead = isRead; }

    public enum NotificationType {
        BUDGET_ALERT, EXPENSE_APPROVAL, EVENT_REMINDER,
        TASK_ASSIGNMENT, RSVP_UPDATE, MESSAGE, SYSTEM
    }
}
