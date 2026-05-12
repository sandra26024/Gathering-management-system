package com.rwanda.gms.dto;

import com.rwanda.gms.entity.Expense;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public class ExpenseDto {

    public static class CreateRequest {
        @NotNull private UUID eventId;
        @NotNull private Expense.Category category;
        private UUID vendorId;
        private String vendorName;
        private String description;
        @NotNull @Positive private BigDecimal amount;
        @NotNull private LocalDate expenseDate;
        private String notes;

        public UUID getEventId() { return eventId; }
        public Expense.Category getCategory() { return category; }
        public UUID getVendorId() { return vendorId; }
        public String getVendorName() { return vendorName; }
        public String getDescription() { return description; }
        public BigDecimal getAmount() { return amount; }
        public LocalDate getExpenseDate() { return expenseDate; }
        public String getNotes() { return notes; }

        public void setEventId(UUID v) { this.eventId = v; }
        public void setCategory(Expense.Category v) { this.category = v; }
        public void setVendorId(UUID v) { this.vendorId = v; }
        public void setVendorName(String v) { this.vendorName = v; }
        public void setDescription(String v) { this.description = v; }
        public void setAmount(BigDecimal v) { this.amount = v; }
        public void setExpenseDate(LocalDate v) { this.expenseDate = v; }
        public void setNotes(String v) { this.notes = v; }
    }

    public static class Response {
        private UUID expenseId;
        private UUID eventId;
        private String eventName;
        private UUID vendorId;
        private String vendorName;
        private Expense.Category category;
        private String description;
        private BigDecimal amount;
        private Expense.Status status;
        private String receiptUrl;
        private LocalDate expenseDate;
        private String notes;
        private LocalDateTime createdDate;

        public UUID getExpenseId() { return expenseId; }
        public UUID getEventId() { return eventId; }
        public String getEventName() { return eventName; }
        public UUID getVendorId() { return vendorId; }
        public String getVendorName() { return vendorName; }
        public Expense.Category getCategory() { return category; }
        public String getDescription() { return description; }
        public BigDecimal getAmount() { return amount; }
        public Expense.Status getStatus() { return status; }
        public String getReceiptUrl() { return receiptUrl; }
        public LocalDate getExpenseDate() { return expenseDate; }
        public String getNotes() { return notes; }
        public LocalDateTime getCreatedDate() { return createdDate; }

        public static Response from(Expense e) {
            Response r = new Response();
            r.expenseId = e.getExpenseId();
            r.eventId = e.getEvent().getEventId();
            r.eventName = e.getEvent().getEventName();
            r.vendorId = e.getVendor() != null ? e.getVendor().getVendorId() : null;
            r.vendorName = e.getVendorName();
            r.category = e.getCategory();
            r.description = e.getDescription();
            r.amount = e.getAmount();
            r.status = e.getStatus();
            r.receiptUrl = e.getReceiptUrl();
            r.expenseDate = e.getExpenseDate();
            r.notes = e.getNotes();
            r.createdDate = e.getCreatedDate();
            return r;
        }
    }
}
