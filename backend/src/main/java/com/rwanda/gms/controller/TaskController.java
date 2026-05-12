package com.rwanda.gms.controller;

import com.rwanda.gms.dto.TaskDto;
import com.rwanda.gms.entity.OrganizerUser;
import com.rwanda.gms.entity.Task;
import com.rwanda.gms.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    public ResponseEntity<TaskDto.Response> create(@Valid @RequestBody TaskDto.CreateRequest request,
                                                    @AuthenticationPrincipal OrganizerUser user) {
        return ResponseEntity.ok(taskService.create(request, user));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<Page<TaskDto.Response>> getByEvent(@PathVariable UUID eventId, Pageable pageable) {
        return ResponseEntity.ok(taskService.getByEvent(eventId, pageable));
    }

    @GetMapping("/{taskId}")
    public ResponseEntity<TaskDto.Response> getById(@PathVariable UUID taskId) {
        return ResponseEntity.ok(taskService.getById(taskId));
    }

    @PutMapping("/{taskId}")
    public ResponseEntity<TaskDto.Response> update(@PathVariable UUID taskId,
                                                    @Valid @RequestBody TaskDto.CreateRequest request) {
        return ResponseEntity.ok(taskService.update(taskId, request));
    }

    @PutMapping("/{taskId}/status")
    public ResponseEntity<TaskDto.Response> updateStatus(@PathVariable UUID taskId,
                                                          @RequestParam Task.Status status) {
        return ResponseEntity.ok(taskService.updateStatus(taskId, status));
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> delete(@PathVariable UUID taskId) {
        taskService.delete(taskId);
        return ResponseEntity.noContent().build();
    }
}
