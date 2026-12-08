package com.ticketbooking.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Sales and revenue for a period (by payment date).
 * Revenue counts paid tickets whose booking is still confirmed;
 * a paid ticket that was cancelled later is shown separately as a refund.
 */
public record SalesReport(
        LocalDate from,
        LocalDate to,
        Summary summary,
        List<CategoryRow> byCategory,
        List<DayRow> byDay,
        List<EventRow> topEvents
) {
    public record Summary(
            BigDecimal revenue,
            long ticketsSold,
            BigDecimal averageTicketPrice,
            long refundedTickets,
            BigDecimal refundedAmount,
            long failedPayments
    ) {
    }

    public record CategoryRow(String type, long ticketsSold, BigDecimal revenue) {
    }

    public record DayRow(LocalDate date, long ticketsSold, BigDecimal revenue) {
    }

    public record EventRow(String type, Long eventId, String title, long ticketsSold, BigDecimal revenue) {
    }
}
