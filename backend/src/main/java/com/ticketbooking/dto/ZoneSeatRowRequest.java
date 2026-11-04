package com.ticketbooking.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ZoneSeatRowRequest(
        @NotBlank(message = "Enter the zone or sector")
        @Size(max = 30, message = "No longer than 30 characters")
        String zone,

        @NotNull(message = "Enter the row number")
        @Positive(message = "Row number must be greater than 0")
        @Max(value = 50, message = "Row number cannot exceed 50")
        Integer rowNumber,

        @NotNull(message = "Enter the number of seats")
        @Positive(message = "Number of seats must be greater than 0")
        @Max(value = 60, message = "No more than 60 seats per row")
        Integer seatCount,

        @NotNull(message = "Enter the price")
        @Positive(message = "Price must be greater than 0")
        @DecimalMax(value = "10000000", message = "Price is too high")
        BigDecimal price
) {
}
