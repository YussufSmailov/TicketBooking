package com.ticketbooking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileRequest(
        @NotBlank(message = "Enter your name")
        @Size(min = 2, max = 100, message = ValidationRules.NAME_SIZE_MESSAGE)
        @Pattern(regexp = ValidationRules.NAME, message = ValidationRules.NAME_MESSAGE)
        String fullName,

        @NotBlank(message = "Enter your phone number")
        @Pattern(regexp = ValidationRules.PHONE, message = ValidationRules.PHONE_MESSAGE)
        String phone
) {
}
