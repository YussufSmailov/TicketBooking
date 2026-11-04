package com.ticketbooking.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record MatchRequest(
        @NotNull(message = "Choose the home team")
        Long homeTeamId,

        @NotNull(message = "Choose the away team")
        Long awayTeamId,

        @NotBlank(message = "Enter the tournament")
        @Size(max = 100, message = "No longer than 100 characters")
        String tournament,

        @Size(max = 30, message = "No longer than 30 characters")
        String roundName,

        @NotNull(message = "Enter the match date")
        @FutureOrPresent(message = "The match date cannot be in the past")
        LocalDate matchDate,

        @NotNull(message = "Enter the match time")
        LocalTime matchTime,

        @Size(max = 2000, message = "Description must be no longer than 2000 characters")
        String description,

        @Size(max = 300, message = "Link must be no longer than 300 characters")
        @Pattern(regexp = ValidationRules.POSTER_URL, message = ValidationRules.POSTER_URL_MESSAGE)
        String posterUrl
) {
}
