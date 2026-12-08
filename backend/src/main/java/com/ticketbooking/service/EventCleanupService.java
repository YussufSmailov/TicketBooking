package com.ticketbooking.service;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Removes the seats (and cancelled bookings) of an event before the admin deletes it.
 * Deleting is refused when somebody still has a pending or confirmed booking,
 * so paid tickets and payment history are never lost.
 */
@Service
public class EventCleanupService {

    private static final String CINEMA_SEATS_OF_MOVIE =
            "SELECT seat_id FROM seats WHERE session_id IN (SELECT session_id FROM sessions WHERE movie_id = ?)";
    private static final String CINEMA_SEATS_OF_SESSION = "SELECT seat_id FROM seats WHERE session_id = ?";
    private static final String CONCERT_SEATS = "SELECT seat_id FROM concert_seats WHERE concert_id = ?";
    private static final String MATCH_SEATS = "SELECT seat_id FROM match_seats WHERE match_id = ?";

    private final JdbcTemplate jdbc;

    public EventCleanupService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public void removeMovieShowtimes(Long movieId) {
        removeSeats("cinema", "payments", "bookings", "seats", CINEMA_SEATS_OF_MOVIE, movieId,
                "This movie already has bookings, so it cannot be deleted");
        jdbc.update("DELETE FROM sessions WHERE movie_id = ?", movieId);
    }

    @Transactional
    public void removeSessionSeats(Long sessionId) {
        removeSeats("cinema", "payments", "bookings", "seats", CINEMA_SEATS_OF_SESSION, sessionId,
                "This showtime already has bookings, so it cannot be deleted");
    }

    @Transactional
    public void removeConcertSeats(Long concertId) {
        removeSeats("concert", "concert_payments", "concert_bookings", "concert_seats", CONCERT_SEATS, concertId,
                "This concert already has bookings, so it cannot be deleted");
    }

    @Transactional
    public void removeMatchSeats(Long matchId) {
        removeSeats("sport", "match_payments", "match_bookings", "match_seats", MATCH_SEATS, matchId,
                "This match already has bookings, so it cannot be deleted");
    }

    private void removeSeats(String type, String payments, String bookings, String seats,
                             String seatIds, Long id, String refusal) {
        Integer active = jdbc.queryForObject("SELECT COUNT(*) FROM " + bookings
                + " WHERE status <> 'Cancelled' AND seat_id IN (" + seatIds + ")", Integer.class, id);
        if (active != null && active > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, refusal);
        }
        jdbc.update("DELETE FROM " + payments + " WHERE booking_id IN (SELECT booking_id FROM " + bookings
                + " WHERE seat_id IN (" + seatIds + "))", id);
        jdbc.update("DELETE FROM ticket_codes WHERE event_type = ? AND booking_id IN (SELECT booking_id FROM " + bookings
                + " WHERE seat_id IN (" + seatIds + "))", type, id);
        jdbc.update("DELETE FROM " + bookings + " WHERE seat_id IN (" + seatIds + ")", id);
        jdbc.update("DELETE FROM " + seats + " WHERE seat_id IN (" + seatIds + ")", id);
    }
}
