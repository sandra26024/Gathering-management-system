package com.rwanda.gms.service;

import com.rwanda.gms.dto.DashboardDto;
import com.rwanda.gms.entity.Event;
import com.rwanda.gms.entity.Expense;
import com.rwanda.gms.repository.EventRepository;
import com.rwanda.gms.repository.ExpenseRepository;
import com.rwanda.gms.repository.ParticipantRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final EventRepository eventRepository;
    private final ExpenseRepository expenseRepository;
    private final ParticipantRepository participantRepository;

    @Value("${dashboard.max-fetch-size:1000}")
    private int maxFetchSize;

    public DashboardService(EventRepository eventRepository,
                             ExpenseRepository expenseRepository,
                             ParticipantRepository participantRepository) {
        this.eventRepository = eventRepository;
        this.expenseRepository = expenseRepository;
        this.participantRepository = participantRepository;
    }

    public DashboardDto.FullOverview getOverview(UUID organizerId) {
        List<Event> events = eventRepository.findAll(PageRequest.of(0, maxFetchSize)).getContent();

        long totalEvents = events.size();
        long activeEvents = events.stream().filter(e -> e.getStatus() == Event.Status.ACTIVE).count();
        long completedEvents = events.stream().filter(e -> e.getStatus() == Event.Status.COMPLETED).count();

        BigDecimal totalBudget = events.stream().map(Event::getBudgetAllocated).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalExpenses = events.stream().map(Event::getCurrentExpenses).reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalParticipants = events.stream()
                .mapToLong(e -> participantRepository.countByEvent_EventId(e.getEventId()))
                .sum();

        DashboardDto.Overview kpis = DashboardDto.Overview.builder()
                .totalEvents(totalEvents)
                .activeEvents(activeEvents)
                .completedEvents(completedEvents)
                .totalBudgetAllocated(totalBudget)
                .totalExpenses(totalExpenses)
                .totalBudgetRemaining(totalBudget.subtract(totalExpenses))
                .totalParticipants(totalParticipants)
                .build();

        List<DashboardDto.EventSummary> recentEvents = events.stream()
                .sorted(Comparator.comparing(Event::getCreatedDate).reversed())
                .limit(5)
                .map(e -> {
                    double utilization = e.getBudgetAllocated().compareTo(BigDecimal.ZERO) > 0
                            ? e.getCurrentExpenses().divide(e.getBudgetAllocated(), 4, RoundingMode.HALF_UP)
                                .multiply(BigDecimal.valueOf(100)).doubleValue()
                            : 0.0;
                    return DashboardDto.EventSummary.builder()
                            .eventId(e.getEventId().toString())
                            .eventName(e.getEventName())
                            .status(e.getStatus().name())
                            .budgetAllocated(e.getBudgetAllocated())
                            .currentExpenses(e.getCurrentExpenses())
                            .budgetUtilization(utilization)
                            .participantCount(participantRepository.countByEvent_EventId(e.getEventId()))
                            .eventDate(e.getEventDate().toString())
                            .build();
                })
                .collect(Collectors.toList());

        Map<String, Long> eventsByStatus = events.stream()
                .collect(Collectors.groupingBy(e -> e.getStatus().name(), Collectors.counting()));

        List<UUID> eventIds = events.stream().map(Event::getEventId).collect(Collectors.toList());
        List<DashboardDto.CategoryBreakdown> categoryBreakdown = buildCategoryBreakdown(eventIds, totalExpenses);

        return DashboardDto.FullOverview.builder()
                .kpis(kpis)
                .recentEvents(recentEvents)
                .expensesByCategory(categoryBreakdown)
                .eventsByStatus(eventsByStatus)
                .build();
    }

    public DashboardDto.BudgetSummary getBudgetSummary(UUID eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));

        BigDecimal allocated = event.getBudgetAllocated();
        BigDecimal spent = event.getCurrentExpenses();
        BigDecimal remaining = allocated.subtract(spent);

        double utilization = allocated.compareTo(BigDecimal.ZERO) > 0
                ? spent.divide(allocated, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;

        String level = utilization <= 50 ? "GREEN" : utilization <= 80 ? "YELLOW" : utilization <= 95 ? "ORANGE" : "RED";

        return DashboardDto.BudgetSummary.builder()
                .allocated(allocated).spent(spent).remaining(remaining)
                .utilizationPercent(utilization).utilizationLevel(level)
                .build();
    }

    private List<DashboardDto.CategoryBreakdown> buildCategoryBreakdown(List<UUID> eventIds, BigDecimal total) {
        if (eventIds.isEmpty()) return Collections.emptyList();

        Map<Expense.Category, BigDecimal> categoryTotals = new EnumMap<>(Expense.Category.class);
        for (UUID eventId : eventIds) {
            expenseRepository.findByEvent_EventId(eventId, PageRequest.of(0, maxFetchSize)).getContent()
                    .stream()
                    .filter(e -> e.getStatus() == Expense.Status.APPROVED)
                    .forEach(e -> categoryTotals.merge(e.getCategory(), e.getAmount(), BigDecimal::add));
        }

        return categoryTotals.entrySet().stream()
                .map(entry -> {
                    double pct = total.compareTo(BigDecimal.ZERO) > 0
                            ? entry.getValue().divide(total, 4, RoundingMode.HALF_UP)
                                .multiply(BigDecimal.valueOf(100)).doubleValue()
                            : 0.0;
                    return DashboardDto.CategoryBreakdown.builder()
                            .category(entry.getKey().name())
                            .amount(entry.getValue())
                            .percentage(pct)
                            .build();
                })
                .sorted(Comparator.comparing(DashboardDto.CategoryBreakdown::getAmount).reversed())
                .collect(Collectors.toList());
    }
}
