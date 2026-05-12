package com.rwanda.gms.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "team_members")
public class TeamMember {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "member_id")
    private UUID memberId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organizer_id", nullable = false)
    private OrganizerUser organizer;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(nullable = false, length = 30)
    @Enumerated(EnumType.STRING)
    private OrganizerUser.Role role = OrganizerUser.Role.VIEWER;

    @Column(nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Status status = Status.ACTIVE;

    @Column(name = "joined_date", nullable = false, updatable = false)
    private LocalDateTime joinedDate = LocalDateTime.now();

    // Getters
    public UUID getMemberId() { return memberId; }
    public OrganizerUser getOrganizer() { return organizer; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public OrganizerUser.Role getRole() { return role; }
    public Status getStatus() { return status; }
    public LocalDateTime getJoinedDate() { return joinedDate; }

    // Setters
    public void setOrganizer(OrganizerUser organizer) { this.organizer = organizer; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setRole(OrganizerUser.Role role) { this.role = role; }
    public void setStatus(Status status) { this.status = status; }

    public enum Status { ACTIVE, INACTIVE }
}
