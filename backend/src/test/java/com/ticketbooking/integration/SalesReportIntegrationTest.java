package com.ticketbooking.integration;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SalesReportIntegrationTest extends IntegrationTestSupport {

    @Autowired
    private JdbcTemplate jdbc;

    private String adminToken() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"admin@ticketbooking.kz\", \"password\": \"test-admin-password-1\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return readJson(result).get("token").asText();
    }

    private JsonNode report(String token, String query) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/reports/sales" + query).header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        return readJson(result);
    }

    private JsonNode todayReport(String token) throws Exception {
        String today = LocalDate.now().toString();
        return report(token, "?from=" + today + "&to=" + today);
    }

    private List<Long> freeConcertSeats(int count) {
        return jdbc.queryForList("""
                SELECT cs.seat_id FROM concert_seats cs
                JOIN concerts c ON c.concert_id = cs.concert_id
                WHERE cs.status = 'Available' AND c.concert_date > CURRENT_DATE
                  AND c.concert_id = (SELECT MIN(x.concert_id) FROM concerts x WHERE x.concert_date > CURRENT_DATE)
                ORDER BY cs.seat_id LIMIT ?
                """, Long.class, count);
    }

    private BigDecimal price(Long seatId) {
        return jdbc.queryForObject("SELECT price FROM concert_seats WHERE seat_id = ?", BigDecimal.class, seatId);
    }

    /** Books concert seats and pays with the given card. Returns the booking ids. */
    private List<Long> buy(String token, List<Long> seatIds, String cardNumber) throws Exception {
        MvcResult booking = mockMvc.perform(post("/api/concert/bookings").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seatIds\": " + seatIds + "}"))
                .andExpect(status().isCreated())
                .andReturn();
        List<Long> bookingIds = new ArrayList<>();
        readJson(booking).forEach(item -> bookingIds.add(item.get("bookingId").asLong()));
        mockMvc.perform(post("/api/payments/concert").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"bookingIds": %s, "newCard": {"cardNumber": "%s", "holderName": "TEST USER", "expMonth": 12, "expYear": 2030, "cvv": "123"}, "saveCard": false}
                                """.formatted(bookingIds, cardNumber)))
                .andExpect(status().isOk());
        return bookingIds;
    }

    private BigDecimal money(JsonNode node) {
        return new BigDecimal(node.asText());
    }

    private JsonNode concertRow(JsonNode report) {
        for (JsonNode row : report.get("byCategory")) {
            if (row.get("type").asText().equals("concert")) {
                return row;
            }
        }
        throw new AssertionError("no concert row");
    }

    @Test
    void salesRefundsAndDeclinedPaymentsAreCountedSeparately() throws Exception {
        String admin = adminToken();
        String customer = registerAndLogin("Report Buyer");
        List<Long> seats = freeConcertSeats(3);
        BigDecimal paid = price(seats.get(0)).add(price(seats.get(1)));
        JsonNode before = todayReport(admin);

        List<Long> bookings = buy(customer, seats.subList(0, 2), "4242424242424242");
        buy(customer, seats.subList(2, 3), "4000000000020000");

        JsonNode afterSale = todayReport(admin);
        assertThat(afterSale.get("summary").get("ticketsSold").asLong())
                .isEqualTo(before.get("summary").get("ticketsSold").asLong() + 2);
        assertThat(money(afterSale.get("summary").get("revenue")))
                .isEqualByComparingTo(money(before.get("summary").get("revenue")).add(paid));
        assertThat(money(concertRow(afterSale).get("revenue")))
                .isEqualByComparingTo(money(concertRow(before).get("revenue")).add(paid));
        assertThat(afterSale.get("summary").get("failedPayments").asLong())
                .isEqualTo(before.get("summary").get("failedPayments").asLong() + 1);
        assertThat(money(afterSale.get("byDay").get(0).get("revenue")))
                .isEqualByComparingTo(money(afterSale.get("summary").get("revenue")));

        // a paid ticket cancelled later leaves the revenue and shows up as a refund
        mockMvc.perform(put("/api/me/bookings/concert/" + bookings.get(0) + "/cancel")
                        .header("Authorization", "Bearer " + customer))
                .andExpect(status().isNoContent());
        JsonNode afterCancel = todayReport(admin);
        assertThat(afterCancel.get("summary").get("ticketsSold").asLong())
                .isEqualTo(afterSale.get("summary").get("ticketsSold").asLong() - 1);
        assertThat(money(afterCancel.get("summary").get("revenue")))
                .isEqualByComparingTo(money(afterSale.get("summary").get("revenue")).subtract(price(seats.get(0))));
        assertThat(afterCancel.get("summary").get("refundedTickets").asLong())
                .isEqualTo(afterSale.get("summary").get("refundedTickets").asLong() + 1);
    }

    @Test
    void defaultPeriodIsLast30DaysWithEveryDayAndCategoryListed() throws Exception {
        JsonNode report = report(adminToken(), "");

        assertThat(report.get("to").asText()).isEqualTo(LocalDate.now().toString());
        assertThat(report.get("from").asText()).isEqualTo(LocalDate.now().minusDays(29).toString());
        assertThat(report.get("byDay")).hasSize(30);
        assertThat(report.get("byCategory")).hasSize(3);
        // seed data has paid tickets, so the demo report is not empty
        assertThat(report.get("summary").get("ticketsSold").asLong()).isPositive();
        assertThat(report.get("topEvents").size()).isBetween(1, 10);

        BigDecimal sumOfDays = BigDecimal.ZERO;
        for (JsonNode day : report.get("byDay")) {
            sumOfDays = sumOfDays.add(money(day.get("revenue")));
        }
        assertThat(sumOfDays).isEqualByComparingTo(money(report.get("summary").get("revenue")));
    }

    @Test
    void wrongPeriodIsRejectedAndCustomersCannotSeeReports() throws Exception {
        String admin = adminToken();
        mockMvc.perform(get("/api/reports/sales?from=2026-05-10&to=2026-05-01").header("Authorization", "Bearer " + admin))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/reports/sales?from=2024-01-01&to=2026-01-01").header("Authorization", "Bearer " + admin))
                .andExpect(status().isBadRequest());

        String customer = registerAndLogin("Nosy Customer");
        mockMvc.perform(get("/api/reports/sales").header("Authorization", "Bearer " + customer))
                .andExpect(status().isForbidden());
    }
}
