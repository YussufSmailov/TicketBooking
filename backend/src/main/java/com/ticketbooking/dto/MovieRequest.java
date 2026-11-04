package com.ticketbooking.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record MovieRequest(
        @NotBlank(message = "Enter the movie title")
        @Size(max = 150, message = "Title must be no longer than 150 characters")
        String title,

        @NotNull(message = "Enter the duration")
        @Positive(message = "Duration must be greater than 0")
        @Max(value = 600, message = "Duration cannot exceed 600 minutes")
        Integer durationMin,

        @NotBlank(message = "Enter the age rating")
        @Pattern(regexp = ValidationRules.AGE_RATING, message = "Rating format: 0+, 6+, 12+, 14+, 16+, 18+ or 21+")
        String ageRating,

        @Size(max = 50, message = "Genre must be no longer than 50 characters")
        String genre,

        LocalDate releaseDate,

        boolean premiere,

        @Size(max = 2000, message = "Description must be no longer than 2000 characters")
        String description,

        @Size(max = 300, message = "Link must be no longer than 300 characters")
        @Pattern(regexp = ValidationRules.POSTER_URL, message = ValidationRules.POSTER_URL_MESSAGE)
        String posterUrl
) {
}
