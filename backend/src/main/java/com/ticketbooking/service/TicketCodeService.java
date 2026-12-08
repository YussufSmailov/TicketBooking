package com.ticketbooking.service;

import com.ticketbooking.dto.TicketCheckResult;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.sql.Date;
import java.sql.Time;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Map;

/**
 * QR codes of paid tickets.
 * Every paid booking gets one random, unguessable code (128 bits). The QR image shows this code.
 * At the entrance the admin checks the code once: the first check marks the ticket as used,
 * every later check of the same code is refused, so a ticket cannot be used twice.
 */
@Service
public class TicketCodeService {

    public record TicketCode(String code, LocalDateTime usedAt) {
    }

    private static final SecureRandom RANDOM = new SecureRandom();

    /** Event details of a booking, per booking type ("sport" is the type used for KPL matches). */
    private static final Map<String, String> TICKET_DETAILS = Map.of(
            "cinema", """
                    SELECT b.status, u.full_name, m.title AS event_title, ss.session_date AS event_date,
                           ss.session_time AS event_time, NULL AS zone, s.seat_number
                    FROM bookings b
                    JOIN users u ON u.user_id = b.user_id
                    JOIN seats s ON s.seat_id = b.seat_id
                    JOIN sessions ss ON ss.session_id = s.session_id
                    JOIN movies m ON m.movie_id = ss.movie_id
                    WHERE b.booking_id = ?
                    """,
            "concert", """
                    SELECT b.status, u.full_name, c.artist || ' — ' || c.title AS event_title, c.concert_date AS event_date,
                           c.concert_time AS event_time, s.zone, s.seat_number
                    FROM concert_bookings b
                    JOIN users u ON u.user_id = b.user_id
                    JOIN concert_seats s ON s.seat_id = b.seat_id
                    JOIN concerts c ON c.concert_id = s.concert_id
                    WHERE b.booking_id = ?
                    """,
            "sport", """
                    SELECT b.status, u.full_name, home.name || ' — ' || away.name AS event_title, m.match_date AS event_date,
                           m.match_time AS event_time, s.sector AS zone, s.seat_number
                    FROM match_bookings b
                    JOIN users u ON u.user_id = b.user_id
                    JOIN match_seats s ON s.seat_id = b.seat_id
                    JOIN matches m ON m.match_id = s.match_id
                    JOIN teams home ON home.team_id = m.home_team_id
                    JOIN teams away ON away.team_id = m.away_team_id
                    WHERE b.booking_id = ?
                    """);

    private final JdbcTemplate jdbc;

    public TicketCodeService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** Returns the QR code of a paid booking, creating it the first time. Safe to call many times and in parallel. */
    @Transactional
    public TicketCode getOrCreate(String type, Long bookingId) {
        checkType(type);
        jdbc.update("INSERT INTO ticket_codes (event_type, booking_id, code) VALUES (?, ?, ?) "
                + "ON CONFLICT (event_type, booking_id) DO NOTHING", type, bookingId, newCode());
        return jdbc.queryForObject("SELECT code, used_at FROM ticket_codes WHERE event_type = ? AND booking_id = ?",
                (rs, row) -> new TicketCode(rs.getString("code"), toDateTime(rs.getTimestamp("used_at"))),
                type, bookingId);
    }

    public boolean isUsed(String type, Long bookingId) {
        Integer used = jdbc.queryForObject("SELECT COUNT(*) FROM ticket_codes "
                + "WHERE event_type = ? AND booking_id = ? AND used_at IS NOT NULL", Integer.class, type, bookingId);
        return used != null && used > 0;
    }

    /**
     * Checks a ticket at the entrance and, if it is valid, marks it as used in the same transaction.
     * The ticket row is locked (SELECT ... FOR UPDATE), so if the same code is scanned twice at once,
     * the second check waits and then sees that the ticket is already used.
     */
    @Transactional
    public TicketCheckResult check(String rawCode, String checkerEmail) {
        String code = rawCode == null ? "" : rawCode.trim();
        if (code.isEmpty() || code.length() > 40) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
        }
        List<Map<String, Object>> rows = jdbc.queryForList(
                "SELECT ticket_id, event_type, booking_id, used_at FROM ticket_codes WHERE code = ? FOR UPDATE", code);
        if (rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
        }
        Map<String, Object> ticket = rows.get(0);
        String type = (String) ticket.get("event_type");
        Long bookingId = ((Number) ticket.get("booking_id")).longValue();
        LocalDateTime usedAt = toDateTime((Timestamp) ticket.get("used_at"));

        List<Map<String, Object>> details = jdbc.queryForList(TICKET_DETAILS.get(type), bookingId);
        if (details.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
        }
        Map<String, Object> booking = details.get(0);
        LocalDate eventDate = ((Date) booking.get("event_date")).toLocalDate();

        if (!"Confirmed".equals(booking.get("status"))) {
            return result("CANCELLED", "This ticket is not valid: the booking was cancelled", type, bookingId, booking, usedAt);
        }
        if (usedAt != null) {
            return result("ALREADY_USED", "This ticket has already been used", type, bookingId, booking, usedAt);
        }
        if (eventDate.isBefore(LocalDate.now())) {
            return result("EVENT_PASSED", "This ticket is for an event that has already taken place", type, bookingId, booking, null);
        }

        LocalDateTime now = LocalDateTime.now();
        jdbc.update("UPDATE ticket_codes SET used_at = ?, checked_by = (SELECT user_id FROM users WHERE email = ?) "
                + "WHERE ticket_id = ?", Timestamp.valueOf(now), checkerEmail, ticket.get("ticket_id"));
        return result("VALID", "Ticket is valid", type, bookingId, booking, now);
    }

    private TicketCheckResult result(String result, String message, String type, Long bookingId,
                                     Map<String, Object> booking, LocalDateTime usedAt) {
        return new TicketCheckResult(result, message, TicketNumber.create(type, bookingId), type,
                (String) booking.get("event_title"),
                ((Date) booking.get("event_date")).toLocalDate(),
                ((Time) booking.get("event_time")).toLocalTime(),
                (String) booking.get("zone"),
                (String) booking.get("seat_number"),
                (String) booking.get("full_name"),
                usedAt);
    }

    private static void checkType(String type) {
        if (!TICKET_DETAILS.containsKey(type)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown booking type");
        }
    }

    private static String newCode() {
        byte[] bytes = new byte[16];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static LocalDateTime toDateTime(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toLocalDateTime();
    }
}
