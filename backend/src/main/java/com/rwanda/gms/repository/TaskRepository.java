package com.rwanda.gms.repository;

import com.rwanda.gms.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TaskRepository extends JpaRepository<Task, UUID> {
    Page<Task> findByEvent_EventId(UUID eventId, Pageable pageable);
    List<Task> findByAssignedTo_OrganizerId(UUID organizerId);
    List<Task> findByEvent_EventIdAndStatus(UUID eventId, Task.Status status);
}
