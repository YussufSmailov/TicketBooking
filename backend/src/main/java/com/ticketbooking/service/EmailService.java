package com.ticketbooking.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.ticketbooking.dto.MyTicket;

import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private static final String BREVO_URL = "https://api.brevo.com/v3/smtp/email";

    private final ObjectProvider<JavaMailSender> mailSender;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private final String brevoApiKey;
    private final String from;
    private final String fromName;
    private final long codeMinutes;

    public EmailService(ObjectProvider<JavaMailSender> mailSender,
                        ObjectMapper objectMapper,
                        @Value("${app.mail.brevo-api-key:${BREVO_API_KEY:}}") String brevoApiKey,
                        @Value("${app.mail.from}") String from,
                        @Value("${app.mail.from-name:Tickets}") String fromName,
                        @Value("${app.verification.code-minutes:15}") long codeMinutes) {
        this.mailSender = mailSender;
        this.objectMapper = objectMapper;
        this.brevoApiKey = brevoApiKey == null ? "" : brevoApiKey.trim();
        this.from = from;
        this.fromName = fromName;
        this.codeMinutes = codeMinutes;
    }

    private boolean deliver(String email, String name, String subject, String text, String html) throws IOException {
        if (!brevoApiKey.isEmpty()) {
            sendWithBrevo(email, name, subject, text, html);
            return true;
        }
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            return false;
        }
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(from, fromName);
            helper.setTo(email);
            helper.setSubject(subject);
            helper.setText(text, html);
            sender.send(message);
            return true;
        } catch (MessagingException | MailException e) {
            throw new IOException("SMTP sending failed", e);
        }
    }

    private void sendWithBrevo(String email, String name, String subject, String text, String html) throws IOException {
        Map<String, Object> body = Map.of(
                "sender", Map.of("name", fromName, "email", from),
                "to", List.of(Map.of("email", email, "name", name == null || name.isBlank() ? email : name)),
                "subject", subject,
                "textContent", text,
                "htmlContent", html);
        HttpRequest request = HttpRequest.newBuilder(URI.create(BREVO_URL))
                .timeout(Duration.ofSeconds(15))
                .header("api-key", brevoApiKey)
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body), StandardCharsets.UTF_8))
                .build();
        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() / 100 != 2) {
                throw new IOException("Brevo answered " + response.statusCode() + ": " + response.body());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IOException("Brevo request was interrupted", e);
        }
    }

    public void sendVerificationCode(String email, String fullName, String code) {
        try {
            boolean sent = deliver(email, fullName, "Verification code: " + code,
                    plainText(fullName, code), htmlText(fullName, code));
            if (!sent) {
                log.warn("Email is not configured (no BREVO_API_KEY or SPRING_MAIL_HOST). Verification code for {}: {}", email, code);
            }
        } catch (IOException e) {
            log.error("Could not send email to {}", email, e);
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Could not send the code email. Please try again later");
        }
    }

    public void sendTickets(String email, String fullName, List<MyTicket> tickets) {
        if (tickets.isEmpty()) {
            return;
        }
        String subject = tickets.size() == 1
                ? "Your ticket " + tickets.get(0).ticketNumber() + ": " + tickets.get(0).eventTitle()
                : "Your tickets (" + tickets.size() + "): " + tickets.get(0).eventTitle();
        List<String> numbers = tickets.stream().map(MyTicket::ticketNumber).toList();
        try {
            boolean sent = deliver(email, fullName, subject, ticketsPlainText(fullName, tickets), ticketsHtml(fullName, tickets));
            if (sent) {
                log.info("Tickets {} sent to {}", numbers, email);
            } else {
                log.warn("Email is not configured (no BREVO_API_KEY or SPRING_MAIL_HOST). Tickets for {}: {}", email, numbers);
            }
        } catch (IOException e) {
            log.error("Could not send tickets to {}", email, e);
        }
    }

    private static final DateTimeFormatter TICKET_DATE =
            DateTimeFormatter.ofPattern("d MMMM yyyy", Locale.ENGLISH);
    private static final DateTimeFormatter TICKET_TIME = DateTimeFormatter.ofPattern("HH:mm");

    static String seatText(MyTicket ticket) {
        String[] parts = ticket.seatNumber().split("-");
        String place = parts.length == 2 ? "row " + parts[0] + ", seat " + parts[1] : "seat " + ticket.seatNumber();
        if (ticket.zone() != null && !ticket.zone().isBlank()) {
            return ticket.zone() + ", " + place;
        }
        return Character.toUpperCase(place.charAt(0)) + place.substring(1);
    }

    static String priceText(BigDecimal price) {
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(Locale.ENGLISH);
        return new DecimalFormat("#,##0.##", symbols).format(price) + " ₸";
    }

    private String whenText(MyTicket ticket) {
        return ticket.eventDate().format(TICKET_DATE) + ", " + ticket.eventTime().format(TICKET_TIME);
    }

    private String ticketsPlainText(String fullName, List<MyTicket> tickets) {
        StringBuilder text = new StringBuilder("Hello, " + fullName + "!\n\nYour payment was successful. Your tickets:\n\n");
        for (MyTicket ticket : tickets) {
            text.append("Ticket ").append(ticket.ticketNumber()).append("\n")
                    .append(ticket.eventTitle()).append("\n")
                    .append(whenText(ticket)).append("\n")
                    .append(ticket.place()).append("\n")
                    .append(seatText(ticket)).append("\n")
                    .append("Price: ").append(priceText(ticket.price())).append("\n\n");
        }
        text.append("Show the ticket number at the entrance. Your tickets are also in your account.");
        return text.toString();
    }

    private String ticketsHtml(String fullName, List<MyTicket> tickets) {
        StringBuilder cards = new StringBuilder();
        for (MyTicket ticket : tickets) {
            cards.append("""
                    <div style="border:1px solid #d7dce4;border-radius:12px;margin:0 0 16px;overflow:hidden">
                      <div style="background:#1c2433;color:#ffffff;padding:12px 16px;font-size:13px;letter-spacing:1px">
                        TICKET <b style="font-size:18px;letter-spacing:2px;margin-left:6px">%s</b>
                      </div>
                      <div style="padding:16px">
                        <div style="font-size:18px;font-weight:bold;margin:0 0 8px">%s</div>
                        <div style="margin:0 0 4px">%s</div>
                        <div style="margin:0 0 4px;color:#5d6879">%s</div>
                        <div style="margin:0 0 8px"><b>%s</b></div>
                        <div style="color:#5d6879">Price: %s</div>
                      </div>
                    </div>
                    """.formatted(escape(ticket.ticketNumber()), escape(ticket.eventTitle()), whenText(ticket),
                    escape(ticket.place()), escape(seatText(ticket)), priceText(ticket.price())));
        }
        return """
                <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#1f2933">
                  <h2 style="margin:0 0 16px">%s</h2>
                  <p>Hello, %s! Your payment was successful.</p>
                  %s
                  <p style="color:#616e7c">Show the ticket number at the entrance. Your tickets are also in your account on the website.</p>
                </div>
                """.formatted(tickets.size() == 1 ? "Your ticket" : "Your tickets", escape(fullName), cards);
    }

    private String plainText(String fullName, String code) {
        return "Hello, " + fullName + "!\n\n"
                + "Your verification code: " + code + "\n"
                + "The code is valid for " + codeMinutes + " minutes.\n\n"
                + "If you did not sign up on our website, just ignore this email.";
    }

    private String htmlText(String fullName, String code) {
        return """
                <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1f2933">
                  <h2 style="margin:0 0 16px">Email confirmation</h2>
                  <p>Hello, %s!</p>
                  <p>Enter this code on the website to finish signing up:</p>
                  <p style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#f1f3f5;padding:16px;text-align:center;border-radius:8px">%s</p>
                  <p style="color:#616e7c">The code is valid for %d minutes. If you did not sign up, just ignore this email.</p>
                </div>
                """.formatted(escape(fullName), code, codeMinutes);
    }

    private String escape(String text) {
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
