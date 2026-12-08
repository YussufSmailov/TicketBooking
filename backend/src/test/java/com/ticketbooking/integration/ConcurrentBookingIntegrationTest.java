package com.ticketbooking.integration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.RequestBuilder;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Sends several requests at exactly the same moment and checks that
 * a seat is never booked twice and a booking is never paid twice.
 */
class ConcurrentBookingIntegrationTest extends IntegrationTestSupport {

    private static final int USERS = 6;
    private static final String SEAT_TAKEN = "One of the selected seats is already taken, please refresh the seat map";

    @Autowired
    private JdbcTemplate jdbc;

    private record Answer(int status, String body) {
    }

    private List<Long> freeCinemaSeats(int count) {
        return jdbc.queryForList("""
                SELECT s.seat_id FROM seats s
                JOIN sessions ss ON ss.session_id = s.session_id
                WHERE s.status = 'Available' AND ss.session_date > CURRENT_DATE
                  AND ss.session_id = (SELECT MAX(x.session_id) FROM sessions x WHERE x.session_date > CURRENT_DATE)
                ORDER BY s.seat_id DESC LIMIT ?
                """, Long.class, count);
    }

    private Long freeConcertSeat() {
        return jdbc.queryForObject("""
                SELECT cs.seat_id FROM concert_seats cs
                JOIN concerts c ON c.concert_id = cs.concert_id
                WHERE cs.status = 'Available' AND c.concert_date > CURRENT_DATE
                ORDER BY cs.seat_id DESC LIMIT 1
                """, Long.class);
    }

    private int activeCinemaBookings(List<Long> seatIds) {
        String ids = String.join(",", seatIds.stream().map(String::valueOf).toList());
        return jdbc.queryForObject("SELECT COUNT(*) FROM bookings WHERE status <> 'Cancelled' AND seat_id IN (" + ids + ")",
                Integer.class);
    }

    private RequestBuilder book(String type, String token, List<Long> seatIds) {
        return post("/api/" + type + "/bookings")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"seatIds\": " + seatIds + "}");
    }

    private RequestBuilder pay(String token, Long bookingId) {
        return post("/api/payments/cinema/" + bookingId)
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"newCard": {"cardNumber": "4242424242424242", "holderName": "TEST USER", "expMonth": 12, "expYear": 2030, "cvv": "123"}, "saveCard": false}
                        """);
    }

    /** Starts all requests together and waits for every answer. */
    private List<Answer> sendAtOnce(List<RequestBuilder> requests) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(requests.size());
        CountDownLatch ready = new CountDownLatch(requests.size());
        CountDownLatch go = new CountDownLatch(1);
        try {
            List<Future<Answer>> futures = new ArrayList<>();
            for (RequestBuilder request : requests) {
                Callable<Answer> call = () -> {
                    ready.countDown();
                    go.await();
                    MvcResult result = mockMvc.perform(request).andReturn();
                    return new Answer(result.getResponse().getStatus(), result.getResponse().getContentAsString());
                };
                futures.add(pool.submit(call));
            }
            ready.await(10, TimeUnit.SECONDS);
            go.countDown();
            List<Answer> answers = new ArrayList<>();
            for (Future<Answer> future : futures) {
                answers.add(future.get(30, TimeUnit.SECONDS));
            }
            return answers;
        } finally {
            pool.shutdownNow();
        }
    }

    private List<String> users(int count) throws Exception {
        List<String> tokens = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            tokens.add(registerAndLogin("Race Tester " + (char) ('A' + i)));
        }
        return tokens;
    }

    private long count(List<Answer> answers, int status) {
        return answers.stream().filter(answer -> answer.status() == status).count();
    }

    @Test
    void manyUsersBookTheSameCinemaSeatAtOnceAndOnlyOneGetsIt() throws Exception {
        Long seatId = freeCinemaSeats(1).get(0);
        List<RequestBuilder> requests = new ArrayList<>();
        for (String token : users(USERS)) {
            requests.add(book("cinema", token, List.of(seatId)));
        }

        List<Answer> answers = sendAtOnce(requests);

        assertThat(count(answers, 201)).isEqualTo(1);
        assertThat(count(answers, 409)).isEqualTo(USERS - 1);
        assertThat(answers).filteredOn(answer -> answer.status() == 409)
                .allSatisfy(answer -> assertThat(answer.body()).contains(SEAT_TAKEN));
        assertThat(activeCinemaBookings(List.of(seatId))).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT status FROM seats WHERE seat_id = ?", String.class, seatId))
                .isEqualTo("Reserved");
    }

    @Test
    void overlappingOrdersAreAllOrNothing() throws Exception {
        List<Long> seats = freeCinemaSeats(3);
        List<String> tokens = users(2);
        List<RequestBuilder> requests = List.of(
                book("cinema", tokens.get(0), List.of(seats.get(0), seats.get(1))),
                book("cinema", tokens.get(1), List.of(seats.get(1), seats.get(2))));

        List<Answer> answers = sendAtOnce(requests);

        assertThat(count(answers, 201)).isEqualTo(1);
        assertThat(count(answers, 409)).isEqualTo(1);
        // only the winner's two seats are booked; the loser's free seat stays available
        assertThat(activeCinemaBookings(seats)).isEqualTo(2);
        Integer reserved = jdbc.queryForObject("SELECT COUNT(*) FROM seats WHERE status = 'Reserved' AND seat_id IN (?, ?, ?)",
                Integer.class, seats.get(0), seats.get(1), seats.get(2));
        assertThat(reserved).isEqualTo(2);
    }

    @Test
    void manyUsersBookTheSameConcertSeatAtOnceAndOnlyOneGetsIt() throws Exception {
        Long seatId = freeConcertSeat();
        List<RequestBuilder> requests = new ArrayList<>();
        for (String token : users(USERS)) {
            requests.add(book("concert", token, List.of(seatId)));
        }

        List<Answer> answers = sendAtOnce(requests);

        assertThat(count(answers, 201)).isEqualTo(1);
        assertThat(count(answers, 409)).isEqualTo(USERS - 1);
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM concert_bookings WHERE status <> 'Cancelled' AND seat_id = ?", Integer.class, seatId))
                .isEqualTo(1);
    }

    @Test
    void payingTheSameBookingTwiceAtOnceCreatesOnePayment() throws Exception {
        String token = users(1).get(0);
        Long seatId = freeCinemaSeats(1).get(0);
        MvcResult booking = mockMvc.perform(book("cinema", token, List.of(seatId)))
                .andExpect(status().isCreated())
                .andReturn();
        Long bookingId = readJson(booking).get(0).get("bookingId").asLong();

        List<Answer> answers = sendAtOnce(List.of(pay(token, bookingId), pay(token, bookingId), pay(token, bookingId)));

        assertThat(count(answers, 200)).isEqualTo(1);
        assertThat(count(answers, 409)).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM payments WHERE booking_id = ?", Integer.class, bookingId))
                .isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT status FROM bookings WHERE booking_id = ?", String.class, bookingId))
                .isEqualTo("Confirmed");
    }
}
