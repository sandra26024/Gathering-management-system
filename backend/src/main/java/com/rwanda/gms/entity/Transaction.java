package com.rwanda.gms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "transaction_id")
    private UUID transactionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id")
    private Vendor vendor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "expense_id")
    private Expense expense;

    @Column(name = "transaction_type", nullable = false, length = 30)
    @Enumerated(EnumType.STRING)
    private TransactionType transactionType;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(name = "payment_method", length = 30)
    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod;

    @Column(nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Status status = Status.PENDING;

    @Column(name = "transaction_date", nullable = false)
    private LocalDateTime transactionDate = LocalDateTime.now();

    @Column(name = "reference_number", length = 100)
    private String referenceNumber;

    // Getters
    public UUID getTransactionId() { return transactionId; }
    public Event getEvent() { return event; }
    public Vendor getVendor() { return vendor; }
    public Expense getExpense() { return expense; }
    public TransactionType getTransactionType() { return transactionType; }
    public String getDescription() { return description; }
    public BigDecimal getAmount() { return amount; }
    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public Status getStatus() { return status; }
    public LocalDateTime getTransactionDate() { return transactionDate; }
    public String getReferenceNumber() { return referenceNumber; }

    // Setters
    public void setEvent(Event event) { this.event = event; }
    public void setVendor(Vendor vendor) { this.vendor = vendor; }
    public void setExpense(Expense expense) { this.expense = expense; }
    public void setTransactionType(TransactionType transactionType) { this.transactionType = transactionType; }
    public void setDescription(String description) { this.description = description; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }
    public void setStatus(Status status) { this.status = status; }
    public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }

    public enum TransactionType { BUDGET_ALLOCATION, EXPENSE, PAYMENT, CONTRIBUTION, REFUND }
    public enum PaymentMethod { BANK_TRANSFER, MTN_MOBILE_MONEY, AIRTEL_MONEY, CASH, CHECK }
    public enum Status { PENDING, COMPLETED, FAILED }
}
