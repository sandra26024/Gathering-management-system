package com.rwanda.gms.controller;

import com.rwanda.gms.entity.OrganizerUser;
import com.rwanda.gms.repository.OrganizerUserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final OrganizerUserRepository userRepository;

    public AdminController(OrganizerUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream().map(u -> Map.<String, Object>of(
            "organizerId",    u.getOrganizerId().toString(),
            "name",           u.getName(),
            "email",          u.getEmail(),
            "phone",          u.getPhone() != null ? u.getPhone() : "",
            "role",           u.getRole().name(),
            "accountStatus",  u.getAccountStatus().name(),
            "failedAttempts", u.getFailedAttempts(),
            "createdDate",    u.getCreatedDate().toString()
        )).toList();
        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<Void> updateRole(@PathVariable UUID id, @RequestParam String role) {
        OrganizerUser user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setRole(OrganizerUser.Role.valueOf(role));
        userRepository.save(user);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<Void> updateStatus(@PathVariable UUID id, @RequestParam String status) {
        OrganizerUser user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setAccountStatus(OrganizerUser.AccountStatus.valueOf(status));
        if (status.equals("ACTIVE")) user.setFailedAttempts(0);
        userRepository.save(user);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id) {
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
