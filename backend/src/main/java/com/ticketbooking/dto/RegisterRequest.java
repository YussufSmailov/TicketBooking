package com.ticketbooking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Enter your name")
        @Size(min = 2, max = 100, message = ValidationRules.NAME_SIZE_MESSAGE)
        @Pattern(regexp = ValidationRules.NAME, message = ValidationRules.NAME_MESSAGE)
        String fullName,

        @NotBlank(message = "Enter your email")
        @Email(message = ValidationRules.EMAIL_MESSAGE)
        @Pattern(regexp = ValidationRules.EMAIL, message = ValidationRules.EMAIL_MESSAGE)
        String email,

        @NotBlank(message = "Enter your phone number")
        @Pattern(regexp = ValidationRules.PHONE, message = ValidationRules.PHONE_MESSAGE)
        String phone,

        @NotBlank(message = "Enter your password")
        @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters")
        @Pattern(regexp = ValidationRules.PASSWORD, message = ValidationRules.PASSWORD_MESSAGE)
        String password
) {
}
