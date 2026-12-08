package com.ticketbooking.controller;

import com.ticketbooking.dto.TicketCheckResult;
import com.ticketbooking.service.TicketCodeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

/** Entrance check of QR tickets. Only for ADMIN (see SecurityConfig). */
@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    public record TicketCheckRequest(String code) {
    }

    private final TicketCodeService ticketCodeService;

    public TicketController(TicketCodeService ticketCodeService) {
        this.ticketCodeService = ticketCodeService;
    }

    /** 200 when the ticket is valid and has just been marked as used; 409 when it must not be accepted. */
    @PostMapping("/check")
    public ResponseEntity<TicketCheckResult> check(@RequestBody TicketCheckRequest request, Principal principal) {
        TicketCheckResult result = ticketCodeService.check(request.code(), principal.getName());
        return ResponseEntity.status(result.valid() ? HttpStatus.OK : HttpStatus.CONFLICT).body(result);
    }
}
