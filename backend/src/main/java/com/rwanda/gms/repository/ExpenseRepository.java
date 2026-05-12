package com.rwanda.gms.repository;

import com.rwanda.gms.entity.Expense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.UUID;

public interface ExpenseRepository extends JpaRepository<Expense, UUID> {
    Page<Expense> findByEvent_EventId(UUID eventId, Pageable pageable);
    Page<Expense> findByEvent_EventIdAndStatus(UUID eventId, Expense.Status status, Pageable pageable);
    Page<Expense> findByEvent_EventIdAndCategory(UUID eventId, Expense.Category category, Pageable pageable);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.event.eventId = :eventId AND e.status = 'APPROVED'")
    BigDecimal sumApprovedByEventId(UUID eventId);
}
