package com.ticketbooking.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;
import java.time.LocalTime;

public record SessionRequest(
        @NotNull(message = "Choose a movie")
        Long movieId,

        @NotNull(message = "Enter the session date")
        @FutureOrPresent(message = "The session date cannot be in the past")
        LocalDate sessionDate,

        @NotNull(message = "Enter the session time")
        LocalTime sessionTime,

        @NotNull(message = "Enter the hall number")
        @Positive(message = "Hall number must be greater than 0")
        @Max(value = 20, message = "Hall number cannot exceed 20")
        Integer hallNumber
) {
}
