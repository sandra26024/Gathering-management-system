package com.rwanda.gms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "expenses")
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "expense_id")
    private UUID expenseId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id")
    private Vendor vendor;

    @Column(nullable = false, length = 50)
    @Enumerated(EnumType.STRING)
    private Category category;

    @Column(name = "vendor_name", length = 150)
    private String vendorName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Status status = Status.PENDING;

    @Column(name = "receipt_url", length = 500)
    private String receiptUrl;

    @Column(name = "expense_date", nullable = false)
    private LocalDate expenseDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();

    @Column(name = "updated_date")
    private LocalDateTime updatedDate;

    @PreUpdate
    public void preUpdate() { this.updatedDate = LocalDateTime.now(); }

    // Getters
    public UUID getExpenseId() { return expenseId; }
    public Event getEvent() { return event; }
    public Vendor getVendor() { return vendor; }
    public Category getCategory() { return category; }
    public String getVendorName() { return vendorName; }
    public String getDescription() { return description; }
    public BigDecimal getAmount() { return amount; }
    public Status getStatus() { return status; }
    public String getReceiptUrl() { return receiptUrl; }
    public LocalDate getExpenseDate() { return expenseDate; }
    public String getNotes() { return notes; }
    public LocalDateTime getCreatedDate() { return createdDate; }
    public LocalDateTime getUpdatedDate() { return updatedDate; }

    // Setters
    public void setEvent(Event event) { this.event = event; }
    public void setVendor(Vendor vendor) { this.vendor = vendor; }
    public void setCategory(Category category) { this.category = category; }
    public void setVendorName(String vendorName) { this.vendorName = vendorName; }
    public void setDescription(String description) { this.description = description; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public void setStatus(Status status) { this.status = status; }
    public void setReceiptUrl(String receiptUrl) { this.receiptUrl = receiptUrl; }
    public void setExpenseDate(LocalDate expenseDate) { this.expenseDate = expenseDate; }
    public void setNotes(String notes) { this.notes = notes; }

    // Builder
    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final Expense e = new Expense();
        public Builder event(Event v) { e.event = v; return this; }
        public Builder vendor(Vendor v) { e.vendor = v; return this; }
        public Builder category(Category v) { e.category = v; return this; }
        public Builder vendorName(String v) { e.vendorName = v; return this; }
        public Builder description(String v) { e.description = v; return this; }
        public Builder amount(BigDecimal v) { e.amount = v; return this; }
        public Builder expenseDate(LocalDate v) { e.expenseDate = v; return this; }
        public Builder notes(String v) { e.notes = v; return this; }
        public Builder status(Status v) { e.status = v; return this; }
        public Expense build() { return e; }
    }

    public enum Category { CATERING, VENUE, DECORATION, TRANSPORT, ENTERTAINMENT, EQUIPMENT, MARKETING, SECURITY, STAFF, MISCELLANEOUS, OTHER }
    public enum Status { PENDING, APPROVED, REJECTED }
}
