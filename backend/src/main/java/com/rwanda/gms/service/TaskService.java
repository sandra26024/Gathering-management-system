package com.rwanda.gms.service;

import com.rwanda.gms.dto.TaskDto;
import com.rwanda.gms.entity.Event;
import com.rwanda.gms.entity.OrganizerUser;
import com.rwanda.gms.entity.Task;
import com.rwanda.gms.repository.EventRepository;
import com.rwanda.gms.repository.OrganizerUserRepository;
import com.rwanda.gms.repository.TaskRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final EventRepository eventRepository;
    private final OrganizerUserRepository userRepository;

    public TaskService(TaskRepository taskRepository,
                       EventRepository eventRepository,
                       OrganizerUserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    public TaskDto.Response create(TaskDto.CreateRequest request, OrganizerUser creator) {
        Event event = null;
        if (request.getEventId() != null) {
            event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        }
        OrganizerUser assignedTo = null;
        if (request.getAssignedTo() != null) {
            assignedTo = userRepository.findById(request.getAssignedTo())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
        }
        Task task = Task.builder()
                .event(event)
                .organizer(creator)
                .title(request.getTitle())
                .description(request.getDescription())
                .assignedTo(assignedTo)
                .dueDate(request.getDueDate())
                .priority(request.getPriority())
                .estimatedHours(request.getEstimatedHours())
                .status(Task.Status.TODO)
                .build();
        return TaskDto.Response.from(taskRepository.save(task));
    }

    public Page<TaskDto.Response> getByEvent(UUID eventId, Pageable pageable) {
        return taskRepository.findByEvent_EventId(eventId, pageable).map(TaskDto.Response::from);
    }

    public TaskDto.Response getById(UUID taskId) {
        return TaskDto.Response.from(findById(taskId));
    }

    public TaskDto.Response updateStatus(UUID taskId, Task.Status status) {
        Task task = findById(taskId);
        task.setStatus(status);
        return TaskDto.Response.from(taskRepository.save(task));
    }

    public TaskDto.Response update(UUID taskId, TaskDto.CreateRequest request) {
        Task task = findById(taskId);
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setPriority(request.getPriority());
        task.setEstimatedHours(request.getEstimatedHours());
        if (request.getAssignedTo() != null) {
            OrganizerUser assignedTo = userRepository.findById(request.getAssignedTo())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            task.setAssignedTo(assignedTo);
        }
        return TaskDto.Response.from(taskRepository.save(task));
    }

    public void delete(UUID taskId) {
        taskRepository.delete(findById(taskId));
    }

    private Task findById(UUID taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found: " + taskId));
    }
}
