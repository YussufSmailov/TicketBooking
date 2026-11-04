package com.ticketbooking.dto;

public record Achievement(
        String id,
        String group,
        int tier,
        int progress,
        int goal,
        int points,
        boolean unlocked
) {
}
