package com.ticketbooking.service;

import com.ticketbooking.dto.MyTicket;
import com.ticketbooking.entity.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TicketEmailService {

    private static final Logger log = LoggerFactory.getLogger(TicketEmailService.class);

    private final MyBookingsService myBookingsService;
    private final UserService userService;
    private final EmailService emailService;

    public TicketEmailService(MyBookingsService myBookingsService, UserService userService, EmailService emailService) {
        this.myBookingsService = myBookingsService;
        this.userService = userService;
        this.emailService = emailService;
    }

    @Async
    public void sendPaidTickets(String userEmail, String type, List<Long> bookingIds) {
        try {
            User user = userService.getByEmail(userEmail);
            List<MyTicket> tickets = myBookingsService.getMyBookings(userEmail).stream()
                    .filter(ticket -> ticket.type().equals(type))
                    .filter(ticket -> bookingIds.contains(ticket.bookingId()))
                    .filter(ticket -> ticket.ticketNumber() != null)
                    .toList();
            emailService.sendTickets(user.getEmail(), user.getFullName(), tickets);
        } catch (RuntimeException e) {
            log.error("Could not prepare the ticket email for {}", userEmail, e);
        }
    }
}
