package com.ticketbooking.dto;

import java.util.List;

public record AchievementsResponse(
        int points,
        int unlockedCount,
        int totalCount,
        List<Achievement> achievements
) {
}
