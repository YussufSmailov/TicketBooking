package com.ticketbooking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VerifyEmailRequest(
        @NotBlank(message = "Enter your email")
        @Pattern(regexp = ValidationRules.EMAIL, message = ValidationRules.EMAIL_MESSAGE)
        String email,

        @NotBlank(message = "Enter the code from the email")
        @Pattern(regexp = "^[0-9]{6}$", message = "The code has 6 digits")
        String code
) {
}
