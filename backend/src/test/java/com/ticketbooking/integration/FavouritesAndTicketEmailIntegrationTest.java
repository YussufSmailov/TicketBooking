package com.ticketbooking.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.ticketbooking.dto.MyTicket;
import com.ticketbooking.entity.Seat;
import com.ticketbooking.entity.MovieSession;
import com.ticketbooking.repository.MovieSessionRepository;
import com.ticketbooking.repository.SeatRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class FavouritesAndTicketEmailIntegrationTest extends IntegrationTestSupport {

    @Autowired
    private MovieSessionRepository sessionRepository;

    @Autowired
    private SeatRepository seatRepository;

    private JsonNode favourites(String token) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/me/favourites").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        return readJson(result);
    }

    @Test
    void userCanAddListAndRemoveFavourites() throws Exception {
        mockMvc.perform(get("/api/me/favourites")).andExpect(status().isUnauthorized());

        String token = registerAndLogin("Favourite Fan");
        assertThat(favourites(token)).isEmpty();

        mockMvc.perform(put("/api/me/favourites/concert/1").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(put("/api/me/favourites/match/1").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(put("/api/me/favourites/concert/1").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        JsonNode cards = favourites(token);
        assertThat(cards).hasSize(2);
        assertThat(cards.get(0).get("type").asText()).isEqualTo("match");
        assertThat(cards.get(1).get("type").asText()).isEqualTo("concert");
        assertThat(cards.get(1).get("id").asLong()).isEqualTo(1);

        String other = registerAndLogin("Other Fan");
        assertThat(favourites(other)).isEmpty();

        mockMvc.perform(delete("/api/me/favourites/concert/1").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        assertThat(favourites(token)).extracting(card -> card.get("type").asText()).containsExactly("match");
    }

    @Test
    void favouriteForMissingEventIsRejected() throws Exception {
        String token = registerAndLogin("Wrong Fan");
        mockMvc.perform(put("/api/me/favourites/movie/99999").header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
        mockMvc.perform(put("/api/me/favourites/theatre/1").header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    @SuppressWarnings("unchecked")
    void paidTicketIsSentByEmail() throws Exception {
        String email = newEmail();
        register("Ticket Mail", email);
        String token = verifyEmail(email, sentCode(email));

        MovieSession session = sessionRepository.findAllByOrderBySessionDateAscSessionTimeAsc().get(1);
        Long seatId = seatRepository.findBySessionSessionIdOrderBySeatIdAsc(session.getSessionId()).stream()
                .filter(seat -> seat.getStatus().equals("Available"))
                .findFirst()
                .map(Seat::getSeatId)
                .orElseThrow();
        MvcResult booking = mockMvc.perform(post("/api/cinema/bookings").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"seatId\": " + seatId + "}"))
                .andExpect(status().isCreated())
                .andReturn();
        Long bookingId = readJson(booking).get(0).get("bookingId").asLong();

        MvcResult payment = mockMvc.perform(post("/api/payments/cinema/" + bookingId).header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"newCard": {"cardNumber": "4242 4242 4242 4242", "holderName": "TEST USER", "expMonth": 12, "expYear": 2030, "cvv": "123"}}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String ticketNumber = readJson(payment).get("ticketNumber").asText();

        ArgumentCaptor<List<MyTicket>> tickets = ArgumentCaptor.forClass(List.class);
        verify(emailService, timeout(5000)).sendTickets(eq(email), eq("Ticket Mail"), tickets.capture());
        assertThat(tickets.getValue()).hasSize(1);
        assertThat(tickets.getValue().get(0).ticketNumber()).isEqualTo(ticketNumber);
        assertThat(tickets.getValue().get(0).eventTitle()).isEqualTo(session.getMovie().getTitle());
    }
}
