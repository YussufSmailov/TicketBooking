package com.ticketbooking.integration;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AdminDeleteEventsIntegrationTest extends IntegrationTestSupport {

    private String adminToken() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"admin@ticketbooking.kz\", \"password\": \"test-admin-password-1\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return readJson(result).get("token").asText();
    }

    private long createMovieWithSeats(String token) throws Exception {
        MvcResult movie = mockMvc.perform(post("/api/cinema/movies").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\": \"Delete Me\", \"durationMin\": 100, \"ageRating\": \"12+\", \"premiere\": false}"))
                .andExpect(status().isCreated())
                .andReturn();
        long movieId = readJson(movie).get("movieId").asLong();

        MvcResult session = mockMvc.perform(post("/api/cinema/sessions").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movieId\": %d, \"sessionDate\": \"2030-01-10\", \"sessionTime\": \"19:00\", \"hallNumber\": 1}"
                                .formatted(movieId)))
                .andExpect(status().isCreated())
                .andReturn();
        long sessionId = readJson(session).get("sessionId").asLong();

        mockMvc.perform(post("/api/cinema/sessions/" + sessionId + "/seats").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"rowNumber\": 1, \"seatCount\": 4, \"price\": 2500}"))
                .andExpect(status().isCreated());
        return movieId;
    }

    @Test
    void movieWithShowtimesAndSeatsButNoBookingsCanBeDeleted() throws Exception {
        String token = adminToken();
        long movieId = createMovieWithSeats(token);

        mockMvc.perform(delete("/api/cinema/movies/" + movieId).header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/cinema/movies/" + movieId))
                .andExpect(status().isNotFound());
    }

    @Test
    void movieWithActiveBookingsIsNotDeleted() throws Exception {
        String token = adminToken();

        mockMvc.perform(delete("/api/cinema/movies/1").header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("This movie already has bookings, so it cannot be deleted"));
        mockMvc.perform(get("/api/cinema/movies/1"))
                .andExpect(status().isOk());
    }
}
