package com.ticketbooking.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record HistoryEvent(
        String type,
        Long eventId,
        String title,
        String subtitle,
        LocalDate date,
        LocalTime time,
        String place,
        String city,
        String posterUrl,
        String homeLogoUrl,
        String awayLogoUrl,
        List<String> seats,
        BigDecimal spent,
        boolean past,
        Integer myRating
) {
}
