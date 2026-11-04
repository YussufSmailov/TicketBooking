package com.ticketbooking.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CardRequest(
        @NotBlank(message = "Enter the card number")
        @Pattern(regexp = "^[0-9 ]{13,23}$", message = "Card number: 13 to 19 digits")
        String cardNumber,

        @NotBlank(message = "Enter the cardholder name")
        @Size(min = 2, max = 100, message = "Cardholder name must be 2 to 100 characters")
        @Pattern(regexp = "^[A-Za-z \\-]+$", message = "Cardholder name in Latin letters, as on the card")
        String holderName,

        @NotNull(message = "Enter the month")
        @Min(value = 1, message = "Month must be 1 to 12")
        @Max(value = 12, message = "Month must be 1 to 12")
        Integer expMonth,

        @NotNull(message = "Enter the year")
        @Min(value = 2000, message = "Invalid year")
        @Max(value = 2100, message = "Invalid year")
        Integer expYear,

        @NotBlank(message = "Enter the CVV")
        @Pattern(regexp = "^[0-9]{3,4}$", message = "CVV: 3 or 4 digits")
        String cvv
) {

    @Override
    public String toString() {
        return "CardRequest[hidden]";
    }
}
