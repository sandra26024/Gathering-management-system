package com.rwanda.gms.controller;

import com.rwanda.gms.dto.DashboardDto;
import com.rwanda.gms.entity.OrganizerUser;
import com.rwanda.gms.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/overview")
    public ResponseEntity<DashboardDto.FullOverview> getOverview(@AuthenticationPrincipal OrganizerUser user) {
        return ResponseEntity.ok(dashboardService.getOverview(user.getOrganizerId()));
    }

    @GetMapping("/budget/{eventId}")
    public ResponseEntity<DashboardDto.BudgetSummary> getBudgetSummary(@PathVariable UUID eventId) {
        return ResponseEntity.ok(dashboardService.getBudgetSummary(eventId));
    }
}
