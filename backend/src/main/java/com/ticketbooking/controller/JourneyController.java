package com.ticketbooking.controller;

import com.ticketbooking.dto.AchievementsResponse;
import com.ticketbooking.dto.HistoryEvent;
import com.ticketbooking.service.JourneyService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/me")
public class JourneyController {

    private final JourneyService journeyService;

    public JourneyController(JourneyService journeyService) {
        this.journeyService = journeyService;
    }

    @GetMapping("/history")
    public List<HistoryEvent> getHistory(Principal principal) {
        return journeyService.getHistory(principal.getName());
    }

    @GetMapping("/achievements")
    public AchievementsResponse getAchievements(Principal principal) {
        return journeyService.getAchievements(principal.getName());
    }
}
