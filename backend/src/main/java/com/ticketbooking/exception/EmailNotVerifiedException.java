package com.ticketbooking.exception;

public class EmailNotVerifiedException extends RuntimeException {

    private final String email;

    public EmailNotVerifiedException(String email) {
        super("Confirm your email: enter the code from the email");
        this.email = email;
    }

    public String getEmail() {
        return email;
    }
}
