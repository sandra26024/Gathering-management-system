package com.rwanda.gms.controller;

import com.rwanda.gms.dto.ExpenseDto;
import com.rwanda.gms.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    public ResponseEntity<ExpenseDto.Response> create(@Valid @RequestBody ExpenseDto.CreateRequest request) {
        return ResponseEntity.ok(expenseService.create(request));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<Page<ExpenseDto.Response>> getByEvent(@PathVariable UUID eventId, Pageable pageable) {
        return ResponseEntity.ok(expenseService.getByEvent(eventId, pageable));
    }

    @GetMapping("/{expenseId}")
    public ResponseEntity<ExpenseDto.Response> getById(@PathVariable UUID expenseId) {
        return ResponseEntity.ok(expenseService.getById(expenseId));
    }

    @PostMapping("/{expenseId}/approve")
    public ResponseEntity<ExpenseDto.Response> approve(@PathVariable UUID expenseId) {
        return ResponseEntity.ok(expenseService.approve(expenseId));
    }

    @PostMapping("/{expenseId}/reject")
    public ResponseEntity<ExpenseDto.Response> reject(@PathVariable UUID expenseId) {
        return ResponseEntity.ok(expenseService.reject(expenseId));
    }

    @DeleteMapping("/{expenseId}")
    public ResponseEntity<Void> delete(@PathVariable UUID expenseId) {
        expenseService.delete(expenseId);
        return ResponseEntity.noContent().build();
    }
}
