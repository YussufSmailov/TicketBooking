package com.ticketbooking.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record ConcertRequest(
        @NotBlank(message = "Enter the artist")
        @Size(max = 100, message = "No longer than 100 characters")
        String artist,

        @NotBlank(message = "Enter the concert title")
        @Size(max = 150, message = "No longer than 150 characters")
        String title,

        @NotBlank(message = "Enter the venue")
        @Size(max = 100, message = "No longer than 100 characters")
        String venue,

        @NotBlank(message = "Enter the city")
        @Size(max = 50, message = "No longer than 50 characters")
        String city,

        @NotNull(message = "Enter the concert date")
        @FutureOrPresent(message = "The concert date cannot be in the past")
        LocalDate concertDate,

        @NotNull(message = "Enter the concert time")
        LocalTime concertTime,

        @Positive(message = "Duration must be greater than 0")
        @Max(value = 600, message = "Duration cannot exceed 600 minutes")
        Integer durationMin,

        @Size(max = 50, message = "Genre must be no longer than 50 characters")
        String genre,

        @Size(max = 2000, message = "Description must be no longer than 2000 characters")
        String description,

        @Size(max = 300, message = "Link must be no longer than 300 characters")
        @Pattern(regexp = ValidationRules.POSTER_URL, message = ValidationRules.POSTER_URL_MESSAGE)
        String posterUrl
) {
}
