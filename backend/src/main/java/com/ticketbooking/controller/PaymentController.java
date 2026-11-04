package com.ticketbooking.controller;

import com.ticketbooking.dto.PaymentRequest;
import com.ticketbooking.dto.PaymentResult;
import com.ticketbooking.service.PaymentService;
import com.ticketbooking.service.TicketEmailService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final TicketEmailService ticketEmailService;

    public PaymentController(PaymentService paymentService, TicketEmailService ticketEmailService) {
        this.paymentService = paymentService;
        this.ticketEmailService = ticketEmailService;
    }

    @PostMapping("/{type}")
    public PaymentResult payMany(@PathVariable String type,
                                 @Valid @RequestBody PaymentRequest request,
                                 Principal principal) {
        PaymentResult result;
        if (type.equals("cinema")) {
            result = paymentService.payCinemaBookings(request.bookingIds(), principal.getName(), request);
        } else if (type.equals("concert")) {
            result = paymentService.payConcertBookings(request.bookingIds(), principal.getName(), request);
        } else if (type.equals("sport")) {
            result = paymentService.payMatchBookings(request.bookingIds(), principal.getName(), request);
        } else {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown booking type");
        }
        return emailTicketsIfPaid(result, principal);
    }

    private PaymentResult emailTicketsIfPaid(PaymentResult result, Principal principal) {
        if (result != null && "Paid".equals(result.paymentStatus())) {
            ticketEmailService.sendPaidTickets(principal.getName(), result.type(), result.bookingIds());
        }
        return result;
    }

    @PostMapping("/{type}/{bookingId}")
    public PaymentResult pay(@PathVariable String type,
                             @PathVariable Long bookingId,
                             @Valid @RequestBody PaymentRequest request,
                             Principal principal) {
        PaymentResult result;
        if (type.equals("cinema")) {
            result = paymentService.payCinemaBooking(bookingId, principal.getName(), request);
        } else if (type.equals("concert")) {
            result = paymentService.payConcertBooking(bookingId, principal.getName(), request);
        } else if (type.equals("sport")) {
            result = paymentService.payMatchBooking(bookingId, principal.getName(), request);
        } else {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown booking type");
        }
        return emailTicketsIfPaid(result, principal);
    }
}
