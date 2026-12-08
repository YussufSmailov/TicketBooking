package com.ticketbooking.service;

import com.ticketbooking.dto.SalesReport;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Date;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

/** Sales and revenue reports for the admin panel. Read-only. */
@Service
public class ReportService {

    static final int MAX_DAYS = 366;

    /**
     * Every payment of the three event types in one shape, limited to the period (by payment date).
     * sold     = paid and the booking is still confirmed (this is the revenue);
     * refunded = paid, but the booking was cancelled afterwards;
     * failed   = the card was declined.
     */
    private static final String PAYMENTS = """
            WITH payments_in_period AS (
                SELECT 'cinema' AS type, m.movie_id AS event_id, m.title AS title,
                       p.amount, p.payment_date, p.status AS payment_status, b.status AS booking_status
                FROM payments p
                JOIN bookings b ON b.booking_id = p.booking_id
                JOIN seats s ON s.seat_id = b.seat_id
                JOIN sessions ss ON ss.session_id = s.session_id
                JOIN movies m ON m.movie_id = ss.movie_id
                UNION ALL
                SELECT 'concert', c.concert_id, c.artist || ' — ' || c.title,
                       p.amount, p.payment_date, p.status, b.status
                FROM concert_payments p
                JOIN concert_bookings b ON b.booking_id = p.booking_id
                JOIN concert_seats s ON s.seat_id = b.seat_id
                JOIN concerts c ON c.concert_id = s.concert_id
                UNION ALL
                SELECT 'sport', m.match_id, home.name || ' — ' || away.name,
                       p.amount, p.payment_date, p.status, b.status
                FROM match_payments p
                JOIN match_bookings b ON b.booking_id = p.booking_id
                JOIN match_seats s ON s.seat_id = b.seat_id
                JOIN matches m ON m.match_id = s.match_id
                JOIN teams home ON home.team_id = m.home_team_id
                JOIN teams away ON away.team_id = m.away_team_id
            ),
            period AS (
                SELECT *,
                       (payment_status = 'Paid' AND booking_status = 'Confirmed') AS sold,
                       (payment_status = 'Paid' AND booking_status = 'Cancelled') AS refunded
                FROM payments_in_period
                WHERE payment_date >= ? AND payment_date < ?
            )
            """;

    private final JdbcTemplate jdbc;

    public ReportService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public SalesReport getSalesReport(LocalDate from, LocalDate to) {
        LocalDate end = to != null ? to : LocalDate.now();
        LocalDate start = from != null ? from : end.minusDays(29);
        if (start.isAfter(end)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The start date must not be after the end date");
        }
        if (ChronoUnit.DAYS.between(start, end) >= MAX_DAYS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The period can be at most one year");
        }
        Date startDate = Date.valueOf(start);
        Date endExclusive = Date.valueOf(end.plusDays(1));

        Map<String, Object> totals = jdbc.queryForMap(PAYMENTS + """
                SELECT COALESCE(SUM(amount) FILTER (WHERE sold), 0) AS revenue,
                       COUNT(*) FILTER (WHERE sold) AS tickets,
                       COUNT(*) FILTER (WHERE refunded) AS refunded_tickets,
                       COALESCE(SUM(amount) FILTER (WHERE refunded), 0) AS refunded_amount,
                       COUNT(*) FILTER (WHERE payment_status = 'Failed') AS failed
                FROM period
                """, startDate, endExclusive);
        BigDecimal revenue = money(totals.get("revenue"));
        long tickets = count(totals.get("tickets"));
        BigDecimal average = tickets == 0 ? BigDecimal.ZERO
                : revenue.divide(BigDecimal.valueOf(tickets), 2, RoundingMode.HALF_UP);
        SalesReport.Summary summary = new SalesReport.Summary(revenue, tickets, average,
                count(totals.get("refunded_tickets")), money(totals.get("refunded_amount")), count(totals.get("failed")));

        // all three categories are always listed, even with no sales
        List<SalesReport.CategoryRow> byCategory = jdbc.query(PAYMENTS + """
                SELECT t.type, COUNT(p.amount) AS tickets, COALESCE(SUM(p.amount), 0) AS revenue
                FROM (VALUES ('cinema', 1), ('concert', 2), ('sport', 3)) AS t (type, position)
                LEFT JOIN period p ON p.type = t.type AND p.sold
                GROUP BY t.type, t.position
                ORDER BY t.position
                """, (rs, row) -> new SalesReport.CategoryRow(rs.getString("type"), rs.getLong("tickets"),
                money(rs.getBigDecimal("revenue"))), startDate, endExclusive);

        // one row for every day of the period, so days without sales show as zero
        List<SalesReport.DayRow> byDay = jdbc.query(PAYMENTS + """
                SELECT d.day::date AS day, COUNT(p.amount) AS tickets, COALESCE(SUM(p.amount), 0) AS revenue
                FROM generate_series(?::date, ?::date, INTERVAL '1 day') AS d (day)
                LEFT JOIN period p ON p.sold AND p.payment_date::date = d.day::date
                GROUP BY d.day
                ORDER BY d.day
                """, (rs, row) -> new SalesReport.DayRow(rs.getDate("day").toLocalDate(), rs.getLong("tickets"),
                money(rs.getBigDecimal("revenue"))), startDate, endExclusive, startDate, Date.valueOf(end));

        List<SalesReport.EventRow> topEvents = jdbc.query(PAYMENTS + """
                SELECT type, event_id, title, COUNT(*) AS tickets, SUM(amount) AS revenue
                FROM period
                WHERE sold
                GROUP BY type, event_id, title
                ORDER BY revenue DESC, tickets DESC, title
                LIMIT 10
                """, (rs, row) -> new SalesReport.EventRow(rs.getString("type"), rs.getLong("event_id"),
                rs.getString("title"), rs.getLong("tickets"), money(rs.getBigDecimal("revenue"))), startDate, endExclusive);

        return new SalesReport(start, end, summary, byCategory, byDay, topEvents);
    }

    private static BigDecimal money(Object value) {
        BigDecimal amount = value == null ? BigDecimal.ZERO : new BigDecimal(value.toString());
        return amount.setScale(2, RoundingMode.HALF_UP);
    }

    private static long count(Object value) {
        return value == null ? 0 : ((Number) value).longValue();
    }
}
