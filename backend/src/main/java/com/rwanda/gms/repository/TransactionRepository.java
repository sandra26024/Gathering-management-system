package com.rwanda.gms.repository;

import com.rwanda.gms.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface TransactionRepository extends JpaRepository<Transaction, UUID> {
    Page<Transaction> findByEvent_EventId(UUID eventId, Pageable pageable);
    Page<Transaction> findByStatus(Transaction.Status status, Pageable pageable);
}
