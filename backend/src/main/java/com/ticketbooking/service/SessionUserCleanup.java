package com.ticketbooking.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.event.ContextClosedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;

@Component
@ConditionalOnProperty(name = "app.cleanup.remove-users-on-shutdown", havingValue = "true")
public class SessionUserCleanup {

    private static final Logger log = LoggerFactory.getLogger(SessionUserCleanup.class);

    private static final String OTHER_USERS = "SELECT user_id FROM users WHERE email NOT IN (?, ?)";

    private final JdbcTemplate jdbc;
    private final TransactionTemplate transaction;
    private final String adminEmail;
    private final String demoUserEmail;

    public SessionUserCleanup(JdbcTemplate jdbc,
                              TransactionTemplate transaction,
                              @Value("${app.admin.email}") String adminEmail,
                              @Value("${app.demo-user.email}") String demoUserEmail) {
        this.jdbc = jdbc;
        this.transaction = transaction;
        this.adminEmail = adminEmail;
        this.demoUserEmail = demoUserEmail;
    }

    @EventListener(ContextClosedEvent.class)
    public void removeOtherUsers() {
        try {
            Integer removed = transaction.execute(status -> {
                for (List<String> tables : List.of(
                        List.of("payments", "bookings", "seats", "cinema"),
                        List.of("concert_payments", "concert_bookings", "concert_seats", "concert"),
                        List.of("match_payments", "match_bookings", "match_seats", "sport"))) {
                    String payments = tables.get(0);
                    String bookings = tables.get(1);
                    String seats = tables.get(2);
                    String ticketType = tables.get(3);
                    jdbc.update("DELETE FROM ticket_codes WHERE event_type = ? AND booking_id IN (SELECT booking_id FROM "
                            + bookings + " WHERE user_id IN (" + OTHER_USERS + "))", ticketType, adminEmail, demoUserEmail);
                    jdbc.update("DELETE FROM " + payments + " WHERE booking_id IN (SELECT booking_id FROM " + bookings
                            + " WHERE user_id IN (" + OTHER_USERS + "))", adminEmail, demoUserEmail);
                    jdbc.update("UPDATE " + seats + " SET status = 'Available' WHERE seat_id IN (SELECT seat_id FROM "
                            + bookings + " WHERE status <> 'Cancelled' AND user_id IN (" + OTHER_USERS + "))",
                            adminEmail, demoUserEmail);
                    jdbc.update("DELETE FROM " + bookings + " WHERE user_id IN (" + OTHER_USERS + ")",
                            adminEmail, demoUserEmail);
                }
                return jdbc.update("DELETE FROM users WHERE email NOT IN (?, ?)", adminEmail, demoUserEmail);
            });
            log.info("Removed users on shutdown: {}. Kept {} and {}", removed, adminEmail, demoUserEmail);
        } catch (RuntimeException e) {
            log.error("Could not remove users on shutdown", e);
        }
    }
}
