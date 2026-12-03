# System Requirements

Project: Ticket Booking System  
Team: 1

## 1. Project scope

The aim of the system is to make booking tickets easier. Customers can find movies, concerts and Kazakhstan Premier League matches in one place, choose seats and pay for tickets.

The first version in Week 9 focused on cinema bookings. In Week 10, the MVP was extended to concerts and football matches with the same booking process.

### First version (Week 9): main booking action and data

The main booking action of the first version was: **a customer chooses a movie session, selects an available seat, enters their details and confirms the booking.** The system checks that the seat is still available before the booking is saved.

The first version stored its data in these core tables (movies and cinema only):

| Table | Purpose |
| --- | --- |
| `users` | Customer data: name, email (unique) and phone. |
| `movies` | Movies shown in the cinema. |
| `sessions` | Showtimes of a movie: date, time and hall. |
| `seats` | Seats of a session with price and status (Available, Reserved, Booked). |
| `bookings` | A booking links one customer to one seat and has a status. |
| `payments` | A payment record linked to a booking (added when payments were introduced). |

These tables were later extended with login data, concerts, football matches, favourites and reviews (see the ER diagram in `docs/er-diagram.png`).

The system has two main user roles:

- Customer: browses events, books tickets and manages personal bookings.
- Administrator: manages events, sessions and seats.

Guests can browse and search for events without an account.

## 2. Initial MVP requirements (Week 10)

These five requirements come from the Week 10 team report.

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| R1 | Customers can view events by category. | Each category shows its own events with date, time and location. |
| R2 | Customers can see available and occupied seats. | Occupied seats are grey and cannot be selected. Available and selected seats are easy to distinguish. |
| R3 | The same seat cannot be sold twice. | A second booking request for the same occupied seat is rejected. |
| R4 | Customer data must be valid. | A request with an invalid email is rejected. |
| R5 | Customers can cancel a booking. | After cancellation, the seat becomes Available again. |

The original main process was: choose a category, choose an event, select a seat, enter customer details, check availability and confirm the booking.

Login, simulated payments, a personal account and an improved seat map were planned for the next milestone.

## 3. Updated functional requirements (End-term)

The following requirements describe the expanded system at the end-term stage.

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR1 | Registration and login | A customer can register, verify their email with a code and log in. An unverified account cannot log in. |
| FR2 | Event catalogue | Users can browse cinema, concerts and football matches and open event details. |
| FR3 | Search and filters | Users can search across event categories and filter results on the category pages. |
| FR4 | Seat selection | The seat map shows available, selected and unavailable seats. Reserved and booked seats cannot be selected. |
| FR5 | Booking | A logged-in customer can reserve up to six available seats for an event. The system rejects an unavailable seat. |
| FR6 | Simulated payment | A successful demo payment confirms the booking. A declined payment cancels the booking and releases the seats. No real money is charged. |
| FR7 | Personal account and tickets | Customers can see their own bookings, filter paid tickets, copy electronic ticket numbers and cancel bookings. |
| FR8 | Ticket notification | After successful payment, the system sends the ticket details by email when mail is configured. |
| FR9 | Favourites | Customers can add and remove events from their favourites. |
| FR10 | Ratings and reviews | Users with a confirmed booking for an event can submit or update a review with a rating from 1 to 5. |
| FR11 | Admin panel | Administrators can add, edit and delete events and manage sessions and seats. Customers cannot access admin actions. |
| FR12 | Multi-language interface | Users can switch interface languages between English, Russian and Kazakh. Event titles and descriptions are not required to be fully translated in this version. |

## 4. Business rules and data requirements

- Each user has a unique email address.
- Each cinema session belongs to one movie. Each seat belongs to a specific session, concert or match.
- Each booking connects one customer and one seat. A payment record is linked to a booking.
- A seat can have only one active booking at a time.
- Seat status must be Available, Reserved or Booked.
- Booking status must be Pending, Confirmed or Cancelled.
- Payment status must be Pending, Paid or Failed.
- Seat prices and payment amounts must be greater than zero.
- Unpaid reservations expire after 10 minutes. The seats become available again when the system releases expired reservations.
- A ticket number is issued after successful payment.
- A customer can have only one review per event and can update that review.
- The system does not store full payment card numbers or CVV codes.

## 5. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Security | Private customer actions require authentication. Admin actions require the ADMIN role. Customers can access only their own private booking and profile information. |
| Input validation | Invalid or missing required data must be rejected with a clear error. |
| Data integrity | Database constraints and transactions must protect booking and payment records from invalid or incomplete changes. |
| Usability | Customers should be able to understand seat states, navigate between event categories and complete a booking without instructions. |
| Maintainability | Frontend, backend and database code should be organised separately. Setup instructions and demo data should be available in the repository. |

## 6. Next steps

- Add a sales analytics dashboard for the administrator.
- Test simultaneous booking requests from two customers.
- Translate event titles and descriptions into all three languages.
- Add QR codes to electronic tickets.
- Improve the seat map with a 3D view.

These are planned improvements, not part of the completed end-term requirements.
