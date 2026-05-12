package com.rwanda.gms.service;

import com.rwanda.gms.dto.ExpenseDto;
import com.rwanda.gms.entity.Event;
import com.rwanda.gms.entity.Expense;
import com.rwanda.gms.entity.Vendor;
import com.rwanda.gms.repository.EventRepository;
import com.rwanda.gms.repository.ExpenseRepository;
import com.rwanda.gms.repository.VendorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final EventRepository eventRepository;
    private final VendorRepository vendorRepository;

    public ExpenseService(ExpenseRepository expenseRepository,
                          EventRepository eventRepository,
                          VendorRepository vendorRepository) {
        this.expenseRepository = expenseRepository;
        this.eventRepository = eventRepository;
        this.vendorRepository = vendorRepository;
    }

    @Transactional
    public ExpenseDto.Response create(ExpenseDto.CreateRequest request) {
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));

        Vendor vendor = null;
        if (request.getVendorId() != null) {
            vendor = vendorRepository.findById(request.getVendorId())
                    .orElseThrow(() -> new IllegalArgumentException("Vendor not found"));
        }

        Expense expense = Expense.builder()
                .event(event)
                .vendor(vendor)
                .category(request.getCategory())
                .vendorName(request.getVendorName())
                .description(request.getDescription())
                .amount(request.getAmount())
                .expenseDate(request.getExpenseDate())
                .notes(request.getNotes())
                .status(Expense.Status.PENDING)
                .build();

        return ExpenseDto.Response.from(expenseRepository.save(expense));
    }

    public Page<ExpenseDto.Response> getByEvent(UUID eventId, Pageable pageable) {
        return expenseRepository.findByEvent_EventId(eventId, pageable).map(ExpenseDto.Response::from);
    }

    public ExpenseDto.Response getById(UUID expenseId) {
        return ExpenseDto.Response.from(findById(expenseId));
    }

    @Transactional
    public ExpenseDto.Response approve(UUID expenseId) {
        Expense expense = findById(expenseId);
        expense.setStatus(Expense.Status.APPROVED);
        Expense saved = expenseRepository.save(expense);
        updateEventExpenses(expense.getEvent());
        return ExpenseDto.Response.from(saved);
    }

    @Transactional
    public ExpenseDto.Response reject(UUID expenseId) {
        Expense expense = findById(expenseId);
        expense.setStatus(Expense.Status.REJECTED);
        return ExpenseDto.Response.from(expenseRepository.save(expense));
    }

    @Transactional
    public void delete(UUID expenseId) {
        Expense expense = findById(expenseId);
        expenseRepository.delete(expense);
        updateEventExpenses(expense.getEvent());
    }

    private void updateEventExpenses(Event event) {
        event.setCurrentExpenses(expenseRepository.sumApprovedByEventId(event.getEventId()));
        eventRepository.save(event);
    }

    private Expense findById(UUID expenseId) {
        return expenseRepository.findById(expenseId)
                .orElseThrow(() -> new IllegalArgumentException("Expense not found: " + expenseId));
    }
}
