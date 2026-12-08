package com.ticketbooking.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Answer of the entrance check. result is VALID (let the person in), ALREADY_USED,
 * CANCELLED or EVENT_PASSED. usedAt is when the ticket was (or has just been) used.
 */
public record TicketCheckResult(
        String result,
        String message,
        String ticketNumber,
        String type,
        String eventTitle,
        LocalDate eventDate,
        LocalTime eventTime,
        String zone,
        String seatNumber,
        String holderName,
        LocalDateTime usedAt
) {
    public boolean valid() {
        return result.equals("VALID");
    }
}
