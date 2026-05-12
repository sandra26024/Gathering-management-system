package com.rwanda.gms.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class DashboardDto {

    public static class Overview {
        private long totalEvents;
        private long activeEvents;
        private long completedEvents;
        private BigDecimal totalBudgetAllocated;
        private BigDecimal totalExpenses;
        private BigDecimal totalBudgetRemaining;
        private long totalParticipants;
        private long pendingExpenses;

        public long getTotalEvents() { return totalEvents; }
        public long getActiveEvents() { return activeEvents; }
        public long getCompletedEvents() { return completedEvents; }
        public BigDecimal getTotalBudgetAllocated() { return totalBudgetAllocated; }
        public BigDecimal getTotalExpenses() { return totalExpenses; }
        public BigDecimal getTotalBudgetRemaining() { return totalBudgetRemaining; }
        public long getTotalParticipants() { return totalParticipants; }
        public long getPendingExpenses() { return pendingExpenses; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Overview o = new Overview();
            public Builder totalEvents(long v) { o.totalEvents = v; return this; }
            public Builder activeEvents(long v) { o.activeEvents = v; return this; }
            public Builder completedEvents(long v) { o.completedEvents = v; return this; }
            public Builder totalBudgetAllocated(BigDecimal v) { o.totalBudgetAllocated = v; return this; }
            public Builder totalExpenses(BigDecimal v) { o.totalExpenses = v; return this; }
            public Builder totalBudgetRemaining(BigDecimal v) { o.totalBudgetRemaining = v; return this; }
            public Builder totalParticipants(long v) { o.totalParticipants = v; return this; }
            public Builder pendingExpenses(long v) { o.pendingExpenses = v; return this; }
            public Overview build() { return o; }
        }
    }

    public static class BudgetSummary {
        private BigDecimal allocated;
        private BigDecimal spent;
        private BigDecimal remaining;
        private double utilizationPercent;
        private String utilizationLevel;

        public BigDecimal getAllocated() { return allocated; }
        public BigDecimal getSpent() { return spent; }
        public BigDecimal getRemaining() { return remaining; }
        public double getUtilizationPercent() { return utilizationPercent; }
        public String getUtilizationLevel() { return utilizationLevel; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final BudgetSummary b = new BudgetSummary();
            public Builder allocated(BigDecimal v) { b.allocated = v; return this; }
            public Builder spent(BigDecimal v) { b.spent = v; return this; }
            public Builder remaining(BigDecimal v) { b.remaining = v; return this; }
            public Builder utilizationPercent(double v) { b.utilizationPercent = v; return this; }
            public Builder utilizationLevel(String v) { b.utilizationLevel = v; return this; }
            public BudgetSummary build() { return b; }
        }
    }

    public static class CategoryBreakdown {
        private String category;
        private BigDecimal amount;
        private double percentage;

        public String getCategory() { return category; }
        public BigDecimal getAmount() { return amount; }
        public double getPercentage() { return percentage; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final CategoryBreakdown c = new CategoryBreakdown();
            public Builder category(String v) { c.category = v; return this; }
            public Builder amount(BigDecimal v) { c.amount = v; return this; }
            public Builder percentage(double v) { c.percentage = v; return this; }
            public CategoryBreakdown build() { return c; }
        }
    }

    public static class EventSummary {
        private String eventId;
        private String eventName;
        private String status;
        private BigDecimal budgetAllocated;
        private BigDecimal currentExpenses;
        private double budgetUtilization;
        private long participantCount;
        private String eventDate;

        public String getEventId() { return eventId; }
        public String getEventName() { return eventName; }
        public String getStatus() { return status; }
        public BigDecimal getBudgetAllocated() { return budgetAllocated; }
        public BigDecimal getCurrentExpenses() { return currentExpenses; }
        public double getBudgetUtilization() { return budgetUtilization; }
        public long getParticipantCount() { return participantCount; }
        public String getEventDate() { return eventDate; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final EventSummary e = new EventSummary();
            public Builder eventId(String v) { e.eventId = v; return this; }
            public Builder eventName(String v) { e.eventName = v; return this; }
            public Builder status(String v) { e.status = v; return this; }
            public Builder budgetAllocated(BigDecimal v) { e.budgetAllocated = v; return this; }
            public Builder currentExpenses(BigDecimal v) { e.currentExpenses = v; return this; }
            public Builder budgetUtilization(double v) { e.budgetUtilization = v; return this; }
            public Builder participantCount(long v) { e.participantCount = v; return this; }
            public Builder eventDate(String v) { e.eventDate = v; return this; }
            public EventSummary build() { return e; }
        }
    }

    public static class FullOverview {
        private Overview kpis;
        private List<EventSummary> recentEvents;
        private List<CategoryBreakdown> expensesByCategory;
        private Map<String, Long> eventsByStatus;

        public Overview getKpis() { return kpis; }
        public List<EventSummary> getRecentEvents() { return recentEvents; }
        public List<CategoryBreakdown> getExpensesByCategory() { return expensesByCategory; }
        public Map<String, Long> getEventsByStatus() { return eventsByStatus; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final FullOverview f = new FullOverview();
            public Builder kpis(Overview v) { f.kpis = v; return this; }
            public Builder recentEvents(List<EventSummary> v) { f.recentEvents = v; return this; }
            public Builder expensesByCategory(List<CategoryBreakdown> v) { f.expensesByCategory = v; return this; }
            public Builder eventsByStatus(Map<String, Long> v) { f.eventsByStatus = v; return this; }
            public FullOverview build() { return f; }
        }
    }
}
