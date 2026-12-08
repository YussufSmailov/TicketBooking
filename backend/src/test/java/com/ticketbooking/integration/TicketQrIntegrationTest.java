package com.ticketbooking.integration;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MvcResult;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class TicketQrIntegrationTest extends IntegrationTestSupport {

    @Autowired
    private JdbcTemplate jdbc;

    private String adminToken() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"admin@ticketbooking.kz\", \"password\": \"test-admin-password-1\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return readJson(result).get("token").asText();
    }

    private List<Long> freeCinemaSeats(int count) {
        return jdbc.queryForList("""
                SELECT s.seat_id FROM seats s
                JOIN sessions ss ON ss.session_id = s.session_id
                WHERE s.status = 'Available' AND ss.session_date > CURRENT_DATE
                  AND ss.session_id = (SELECT MIN(x.session_id) FROM sessions x WHERE x.session_date > CURRENT_DATE)
                ORDER BY s.seat_id LIMIT ?
                """, Long.class, count);
    }

    /** Books the seats, pays for them and returns the user's paid tickets. */
    private List<JsonNode> buyTickets(String token, List<Long> seatIds) throws Exception {
        MvcResult booking = mockMvc.perform(post("/api/cinema/bookings").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seatIds\": " + seatIds + "}"))
                .andExpect(status().isCreated())
                .andReturn();
        List<Long> bookingIds = new ArrayList<>();
        readJson(booking).forEach(item -> bookingIds.add(item.get("bookingId").asLong()));

        mockMvc.perform(post("/api/payments/cinema").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"bookingIds": %s, "newCard": {"cardNumber": "4242424242424242", "holderName": "TEST USER", "expMonth": 12, "expYear": 2030, "cvv": "123"}, "saveCard": false}
                                """.formatted(bookingIds)))
                .andExpect(status().isOk());

        List<JsonNode> tickets = new ArrayList<>();
        readJson(mockMvc.perform(get("/api/me/bookings").header("Authorization", "Bearer " + token)).andReturn())
                .forEach(ticket -> {
                    if (bookingIds.contains(ticket.get("bookingId").asLong())) {
                        tickets.add(ticket);
                    }
                });
        return tickets;
    }

    private MvcResult check(String adminToken, String code) throws Exception {
        return mockMvc.perform(post("/api/tickets/check").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\": \"" + code + "\"}"))
                .andReturn();
    }

    @Test
    void paidTicketsGetDifferentUnguessableQrCodes() throws Exception {
        String token = registerAndLogin("Qr Owner");
        List<JsonNode> tickets = buyTickets(token, freeCinemaSeats(2));

        assertThat(tickets).hasSize(2);
        String first = tickets.get(0).get("qrCode").asText();
        String second = tickets.get(1).get("qrCode").asText();
        assertThat(first).matches("[A-Za-z0-9_-]{22}");
        assertThat(second).matches("[A-Za-z0-9_-]{22}");
        assertThat(first).isNotEqualTo(second);
        assertThat(tickets.get(0).get("ticketUsedAt").isNull()).isTrue();

        // the code stays the same every time the ticket is shown
        List<JsonNode> again = new ArrayList<>();
        readJson(mockMvc.perform(get("/api/me/bookings").header("Authorization", "Bearer " + token)).andReturn())
                .forEach(again::add);
        assertThat(again).anySatisfy(ticket -> assertThat(ticket.get("qrCode").asText()).isEqualTo(first));
    }

    @Test
    void unpaidBookingHasNoQrCode() throws Exception {
        String token = registerAndLogin("Unpaid Owner");
        mockMvc.perform(post("/api/cinema/bookings").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seatIds\": " + freeCinemaSeats(1) + "}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/me/bookings").header("Authorization", "Bearer " + token))
                .andExpect(jsonPath("$[0].status").value("Pending"))
                .andExpect(jsonPath("$[0].qrCode").doesNotExist());
    }

    @Test
    void ticketIsAcceptedOnceAndRefusedTheSecondTime() throws Exception {
        String token = registerAndLogin("Entrance Guest");
        JsonNode ticket = buyTickets(token, freeCinemaSeats(1)).get(0);
        String code = ticket.get("qrCode").asText();
        String admin = adminToken();

        MvcResult first = check(admin, code);
        assertThat(first.getResponse().getStatus()).isEqualTo(200);
        JsonNode firstJson = readJson(first);
        assertThat(firstJson.get("result").asText()).isEqualTo("VALID");
        assertThat(firstJson.get("ticketNumber").asText()).isEqualTo(ticket.get("ticketNumber").asText());
        assertThat(firstJson.get("holderName").asText()).isEqualTo("Entrance Guest");

        MvcResult second = check(admin, code);
        assertThat(second.getResponse().getStatus()).isEqualTo(409);
        assertThat(readJson(second).get("result").asText()).isEqualTo("ALREADY_USED");
        assertThat(readJson(second).get("usedAt").asText()).isEqualTo(firstJson.get("usedAt").asText());

        // the owner sees that the ticket was used and cannot cancel it any more
        mockMvc.perform(get("/api/me/bookings").header("Authorization", "Bearer " + token))
                .andExpect(jsonPath("$[0].ticketUsedAt").isNotEmpty());
        mockMvc.perform(put("/api/me/bookings/cinema/" + ticket.get("bookingId").asLong() + "/cancel")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("This ticket has already been used and cannot be cancelled"));
    }

    @Test
    void sameTicketScannedTwiceAtOnceIsAcceptedOnlyOnce() throws Exception {
        String code = buyTickets(registerAndLogin("Double Scan"), freeCinemaSeats(1)).get(0).get("qrCode").asText();
        String admin = adminToken();

        ExecutorService pool = Executors.newFixedThreadPool(4);
        CountDownLatch go = new CountDownLatch(1);
        try {
            List<Future<Integer>> answers = new ArrayList<>();
            for (int i = 0; i < 4; i++) {
                answers.add(pool.submit(() -> {
                    go.await();
                    return check(admin, code).getResponse().getStatus();
                }));
            }
            go.countDown();
            List<Integer> statuses = new ArrayList<>();
            for (Future<Integer> answer : answers) {
                statuses.add(answer.get(30, TimeUnit.SECONDS));
            }
            assertThat(statuses).containsOnlyOnce(200);
            assertThat(statuses).filteredOn(code409 -> code409 == 409).hasSize(3);
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void cancelledTicketIsRefused() throws Exception {
        String token = registerAndLogin("Cancelled Guest");
        JsonNode ticket = buyTickets(token, freeCinemaSeats(1)).get(0);
        mockMvc.perform(put("/api/me/bookings/cinema/" + ticket.get("bookingId").asLong() + "/cancel")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        MvcResult result = check(adminToken(), ticket.get("qrCode").asText());
        assertThat(result.getResponse().getStatus()).isEqualTo(409);
        assertThat(readJson(result).get("result").asText()).isEqualTo("CANCELLED");
    }

    @Test
    void unknownCodeIsNotFoundAndCustomersCannotCheckTickets() throws Exception {
        assertThat(check(adminToken(), "no-such-code-123456789").getResponse().getStatus()).isEqualTo(404);

        String customer = registerAndLogin("Curious Customer");
        String code = buyTickets(customer, freeCinemaSeats(1)).get(0).get("qrCode").asText();
        assertThat(check(customer, code).getResponse().getStatus()).isEqualTo(403);
    }
}
