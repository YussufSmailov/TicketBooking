# Ticket Booking System

**Lecture:** Thursday 8:00–11:00
**Group:** 1
**Team:** 1 — Ticket Booking System

| Student ID | GitHub username | My contribution |
|---|---|---|
| 24B031999 | ak1666 | Business Analyst / IT Manager: requirements and acceptance criteria, cinema seat map (`CinemaHall`, `SeatRows`), concert and match pages, project diagrams |
| 24B032141 | kanatkyzysabina | UI/UX / Frontend: booking interface, admin panel UI, search and filters, favourites, EN/RU/KK languages |
| 24B032009 | smooth-see | Testing / Security: JWT authentication and access rules, email verification, backend test suite, history page |
| 24B032031 | YussufSmailov | Backend Developer: project setup, booking services and REST API, payments, ticket emails, achievements, deployment |
| 24B031844 | monlaf-sfk | Data / Database: PostgreSQL schema and constraints, seed data, double-booking index, reviews and ratings |

## Demo Components

- 5 or more functions: Works — register and log in (with email code), browse events (movies, concerts, KPL matches), reserve up to 6 seats, demo payment, my tickets, favourites, reviews
- Multi-language: Works — EN/RU/KK language switcher in the header, the choice is applied to the whole interface
- Search: Works — header search across movies, concerts and matches (`/search`), filters on category pages
- Admin panel: Works — `/admin` (ADMIN only): add, edit and delete movies, concerts and matches, their showtimes and seat rows

## Project structure
| Path | What it contains |
|---|---|
| `backend/src/main` | source code of the Spring Boot REST API (controllers, services, entities, security) |
| `backend/src/test` | backend tests (unit, repository, controller, integration) |
| `frontend/src` | source code of the React web interface |
| `seed/` | demo data: `schema.sql` and `data.sql` (same as `backend/src/main/resources`) |
| `docs/` | aim, objectives, competitor analysis, SWOT, use-case, ER and architecture diagrams |
| `scripts/` | helper script for the deployed demo database |
| `.env.example` | list of environment variables without real secrets |
| `AI_USAGE.md` | how the team used AI tools |

---

Educational project: booking tickets for movies, concerts, and matches of the Kazakhstan Premier League (KPL).

- **backend**: Java 17+ (tested on Java 25; the Docker image uses Java 21), Spring Boot 3.3.5, Spring Web, Spring Data JPA, Spring Security + JWT (jjwt 0.12.6), Bean Validation, PostgreSQL
- **frontend**: React 18, Vite, react-router-dom 6.28.0

## Requirements
- Java 17+ (JDK)
- Maven 3.9+
- PostgreSQL (we use version 17)
- Node.js 20 + npm

## How to Run

### 1. Database
1. Install PostgreSQL and create the database: `CREATE DATABASE ticket_booking;`
2. Copy `.env.example` to `.env` and fill in the database details. See `.env.example`.
   Spring Boot does **not** read the `.env` file by itself: export the variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD`, `DEMO_PASSWORD`) in the terminal before starting the backend (for example `export DB_PASSWORD=...`) or set them in IntelliJ IDEA → Run Configuration → Environment variables.
   If they are not set, the defaults from `application.properties` are used: local database `ticket_booking`, user `postgres`, no password, and a local-only JWT secret.
   `JWT_SECRET` must be at least 32 characters, otherwise the backend does not start.
   `ADMIN_PASSWORD` and `DEMO_PASSWORD` have **no default**: the backend does not start until you set them (they become the passwords of the test accounts below).
3. Tables and test data are created from `schema.sql` and `data.sql` **every time the backend and tests start**. The database is recreated each time.
   All dates in `data.sql` are calculated from the current date (`CURRENT_DATE`), so events are always in the future.
4. When the backend stops, all users are deleted from the database except the admin and Amina Seitkali (along with their bookings and reviews). To disable this: `app.cleanup.remove-users-on-shutdown=false`.

### 2. Backend
```
cd backend
mvn spring-boot:run
```
API: http://localhost:8080/api

Tests: `mvn test` (83 tests). The tests use the same `ticket_booking` database and recreate it.

### 3. Frontend
```
cd frontend
npm install
npm run dev
```
Site: http://localhost:5173

If the backend runs on a different port, specify the API address:
```
VITE_API_URL=http://localhost:8099/api npm run dev
```

### Settings in application.properties
| Key | What it is |
|---|---|
| `app.jwt.secret` | secret used to sign JWT (at least 32 characters) |
| `app.jwt.expiration-minutes` | how long a token lives (default 1440 = one day) |
| `app.cors.allowed-origin` | frontend address for CORS (`http://localhost:5173`) |
| `app.admin.*` | details of the admin account created at startup |
| `app.demo-user.*` | password for the test customer from `data.sql` |
| `app.booking.reservation-minutes` | how many minutes a seat is held without payment (10) |
| `app.booking.max-seats` | how many seats one order can include (6) |
| `app.verification.code-minutes` | how long an email confirmation code lives (15) |
| `app.verification.resend-seconds` | how many seconds before a new code can be requested (60) |
| `app.verification.max-attempts` | how many wrong code entries are allowed (5) |

### Reviews, favourites, tickets by email
- **Reviews and ratings** can be left only by someone with a paid ticket for that event (for a movie, for any of its showtimes). Others can see reviews but not the form.
- **Favourites**: the heart on a card or the "Add to favourites" button on an event page. The list is on the `/favourites` page (the "Favourites" button in the header).
- **Ticket by email**: after successful payment, an email with the ticket number, event, seat, and price is sent to the customer. The email is sent in the background. If the mail server is unavailable, the payment still goes through, and the error is written to the log.

### Sending the confirmation code by email
When registering, the user receives a 6-digit code by email (and tickets after payment). They can enter the site only after entering the code.

**Easiest option: Mailpit** (a local mailbox, no sign-ups or passwords):
```
brew install mailpit
mailpit                                   # keep it running
cp backend/mail-local.properties.example backend/mail-local.properties
```
Emails with codes open in the browser at http://localhost:8025. They are not sent to a real inbox. For that, use option 2 in the same file (Gmail with an app password).

For real sending: in `backend/mail-local.properties`, uncomment option 2 and enter the address and app password.
This file is in `.gitignore`, so the password will not end up in the repository. The backend loads it automatically on startup.

Another option is **environment variables**. Example for Gmail:

1. Turn on two-step verification in your Google account and create an "App password" (Google Account → Security → App passwords).
2. Start the backend with these variables:
```
export SPRING_MAIL_HOST=smtp.gmail.com
export SPRING_MAIL_PORT=587
export SPRING_MAIL_USERNAME=your.address@gmail.com
export SPRING_MAIL_PASSWORD="xxxx xxxx xxxx xxxx"   # app password, not your regular password
mvn spring-boot:run
```
In IntelliJ IDEA, these variables are set in Run Configuration → Environment variables.

**If `SPRING_MAIL_HOST` is not set**, no email is sent. Instead, the code is printed to the backend log as the line
`Confirmation code for name@mail.kz: 123456`. This lets you run and test the project without a mail server.
In tests, email sending is replaced with a stub.

## Test Accounts
| Role | Email | Password |
|---|---|---|
| Administrator | `admin@ticketbooking.kz` | the value of `ADMIN_PASSWORD` |
| Customer | `amina@gmail.com` | the value of `DEMO_PASSWORD` |

The admin is created when the backend starts, if it doesn't already exist. New customers can register on the `/register` page.

## Test Cards
Payments are fake: no money is charged, and the full card number and CVV are never stored (the database keeps only the last 4 digits and the brand). The number is checked with the Luhn algorithm, the expiry date must not be in the past, and the CVV must be 3 or 4 digits.

| Number | Result |
|---|---|
| `4242 4242 4242 4242` | payment succeeds: booking Confirmed, seat Booked |
| `4000 0000 0002 0000` | bank declines: payment Failed, booking Cancelled, seat Available again |

Decline rule: any card whose number ends in `0000`. The number `4000 0000 0000 0000` does not work for declines: it fails the Luhn check, and the server responds with 400 "Invalid card number". So use `4000 0000 0002 0000` to test declines.

## How Booking Works
1. The user logs in and selects up to 6 seats for one event. A `Pending` booking is created for each seat, and the seats become `Reserved` for 10 minutes.
2. In the payment window, the user can choose a saved card or enter a new one and tick "Save card".
3. All seats in an order are paid with one card. Card ending in `0000` → all payments `Failed`, bookings `Cancelled`, seats `Available`. Otherwise → payments `Paid`, bookings `Confirmed`, seats `Booked`, and each seat gets its own ticket number.
4. A `@Scheduled` task runs once a minute, cancels `Pending` bookings older than 10 minutes, and releases their seats.
5. Paid tickets appear in the personal account with an electronic ticket number (`CIN-000123`, `CON-000045`, `KPL-000678`). The user can cancel their booking there.

## Endpoints

Without a token: response 401. With a customer token on an admin endpoint: 403. Validation errors: 400 with an `errors` field for each field.

Authorization header: `Authorization: Bearer <token>`.

### Authentication and Profile
| Method | URL | Access | What it does |
|---|---|---|---|
| POST | /api/auth/register | everyone | registration: `fullName`, `email`, `phone`, `password`; sends a code to the email and does **not** issue a token; email already confirmed → 409. Registering again with an unconfirmed email updates the data and sends a new code |
| POST | /api/auth/verify | everyone | `{ "email", "code" }` → confirms the email and returns `token` and `user`. Wrong or expired code → 400 |
| POST | /api/auth/resend-code | everyone | `{ "email" }` → new code; requested sooner than 60 seconds → 429 |
| POST | /api/auth/login | everyone | login, returns `token` and `user`; email not confirmed → 403 `{ "error": "EMAIL_NOT_VERIFIED" }` |
| GET | /api/me | logged-in users | current user from the token |
| PUT | /api/me | logged-in users | change name and phone |
| GET | /api/me/bookings | logged-in users | my movie, concert, and match bookings in one list |
| PUT | /api/me/bookings/{type}/{id}/cancel | logged-in users | cancel my booking (`type`: cinema, concert, sport); someone else's → 403 |
| GET | /api/me/cards | logged-in users | my cards |
| POST | /api/me/cards | logged-in users | add a card |
| DELETE | /api/me/cards/{id} | logged-in users | delete my card |

### Home
| Method | URL | Access | What it does |
|---|---|---|---|
| GET | /api/home | everyone | sections: Premieres, New in Cinema, Concerts, KPL Matches, Coming Soon |

### Search
| Method | URL | Access | What it does |
|---|---|---|---|
| GET | /api/search?q=text | everyone | searches movies, concerts, and matches at once (minimum 2 characters). Case-insensitive, "ё" = "е", all words in the query must match |

### Reviews and Rating
A rating from 1 to 5 stars and an optional comment. One user gets one review per event (resubmitting updates it).
`eventType`: `movie`, `concert`, `match`. Movies, concerts, and matches have `rating` (average rating) and `reviewCount` fields in API responses.

| Method | URL | Access | What it does |
|---|---|---|---|
| GET | /api/reviews/{eventType}/{eventId} | everyone | average rating, star breakdown, and list of reviews (own review first, with `mine: true`) |
| POST | /api/reviews/{eventType}/{eventId} | logged-in users | set or change a rating: `{ "rating": 5, "comment": "..." }` |
| DELETE | /api/reviews/{reviewId} | author or ADMIN | delete a review; someone else's → 403 |

### List Filters
All parameters are optional and can be combined. An invalid value → 400.

| URL | Parameters |
|---|---|
| GET /api/cinema/movies | `q` (title, genre, description), `genre`, `ageRating`, `minRating`, `minDuration`, `maxDuration` (minutes), `date` (has a showtime on this day, `2026-11-20`), `sort`: `rating` (default), `title`, `release`, `duration`, `durationDesc` |
| GET /api/concert/concerts | `q`, `city`, `genre`, `minRating`, `minDuration`, `maxDuration`, `dateFrom`, `dateTo`, `sort`: `date` (default), `rating`, `duration`, `durationDesc` |
| GET /api/sport/matches | `q` (team, city, stadium, Russian works too), `teamId`, `minRating`, `dateFrom`, `dateTo`, `sort`: `date` (default), `rating` |

Example: `/api/cinema/movies?genre=Мультфильм&maxDuration=110&sort=rating` (genre "Мультфильм" means "Animation")

### Cinema
| Method | URL | Access | What it does |
|---|---|---|---|
| GET | /api/cinema/movies | everyone | list of movies with description, poster, and rating (filters above) |
| GET | /api/cinema/movies/{id} | everyone | one movie |
| GET | /api/cinema/movies/{id}/sessions | everyone | showtimes for a movie |
| POST | /api/cinema/movies | ADMIN | add a movie |
| PUT | /api/cinema/movies/{id} | ADMIN | edit a movie |
| DELETE | /api/cinema/movies/{id} | ADMIN | delete a movie |
| GET | /api/cinema/sessions | everyone | all showtimes |
| GET | /api/cinema/sessions/{id} | everyone | one showtime |
| POST | /api/cinema/sessions | ADMIN | add a showtime |
| PUT | /api/cinema/sessions/{id} | ADMIN | edit a showtime |
| DELETE | /api/cinema/sessions/{id} | ADMIN | delete a showtime |
| GET | /api/cinema/sessions/{id}/seats | everyone | seats for a showtime (number in `row-seat` format, e.g. `3-7`) |
| POST | /api/cinema/sessions/{id}/seats | ADMIN | add a row of seats: `rowNumber`, `seatCount`, `price` |
| POST | /api/cinema/bookings | logged-in users | book seats: `{ "seatIds": [5, 6, 7] }` (up to 6 seats for one showtime) or `{ "seatId": 5 }`; returns a list of bookings. If even one seat is taken → 409 and no seats are booked |
| GET | /api/cinema/bookings | ADMIN | all movie bookings |
| PUT | /api/cinema/bookings/{id}/cancel | ADMIN | cancel any booking |

### Concerts
| Method | URL | Access | What it does |
|---|---|---|---|
| GET | /api/concert/concerts | everyone | list of concerts |
| GET | /api/concert/concerts/{id} | everyone | one concert |
| POST / PUT / DELETE | /api/concert/concerts, /api/concert/concerts/{id} | ADMIN | add, edit, delete |
| GET | /api/concert/concerts/{id}/seats | everyone | seats by zone (VIP, Fan zone, Tribune) |
| POST | /api/concert/concerts/{id}/seats | ADMIN | add a row: `zone`, `rowNumber`, `seatCount`, `price` |
| POST | /api/concert/bookings | logged-in users | book seats `{ "seatIds": [...] }` (up to 6 seats for one concert) |
| GET | /api/concert/bookings | ADMIN | all concert bookings |
| PUT | /api/concert/bookings/{id}/cancel | ADMIN | cancel any booking |

### KPL Matches
| Method | URL | Access | What it does |
|---|---|---|---|
| GET | /api/sport/teams | everyone | KPL clubs |
| GET | /api/sport/matches | everyone | list of matches |
| GET | /api/sport/matches/{id} | everyone | one match |
| POST / PUT / DELETE | /api/sport/matches, /api/sport/matches/{id} | ADMIN | add, edit, delete |
| GET | /api/sport/matches/{id}/seats | everyone | seats by sector (West, East, North, South, VIP) |
| POST | /api/sport/matches/{id}/seats | ADMIN | add a row: `zone` (sector), `rowNumber`, `seatCount`, `price` |
| POST | /api/sport/bookings | logged-in users | book seats `{ "seatIds": [...] }` (up to 6 seats for one match) |
| GET | /api/sport/bookings | ADMIN | all match bookings |
| PUT | /api/sport/bookings/{id}/cancel | ADMIN | cancel any booking |

### Payment
| Method | URL | Access | What it does |
|---|---|---|---|
| POST | /api/payments/{type} | booking owner | pay for several bookings at once with one card: same body fields + `"bookingIds": [12, 13]`. Response: total `amount`, `bookingIds`, `ticketNumbers` |
| POST | /api/payments/{type}/{bookingId} | booking owner | pay for one `Pending` booking (`type`: cinema, concert, sport) |

Paying with a saved card:
```json
{ "cardId": 1 }
```
Paying with a new card:
```json
{
  "newCard": { "cardNumber": "4242 4242 4242 4242", "holderName": "AMINA SEITKALI", "expMonth": 12, "expYear": 2030, "cvv": "123" },
  "saveCard": true
}
```

### Users
| Method | URL | Access | What it does |
|---|---|---|---|
| GET | /api/users | ADMIN | all users |
| GET | /api/users/{id} | ADMIN | one user |
| POST | /api/users | ADMIN | add a user without a password |

## Frontend Pages
| URL | Page |
|---|---|
| `/` | home: banner and recommendation carousels |
| `/cinema`, `/concerts`, `/sport` | event lists with search and filters (rating, duration, date, genre, city, team); filters are stored in the page address |
| `/movies/:id` | movie: description, poster, showtimes by day |
| `/sessions/:id` | cinema hall layout, showtime switcher |
| `/concerts/:id` | concert: hall layout with stage and zones |
| `/matches/:id` | match: layout of the Central Stadium of Almaty with sectors |
| `/login`, `/register` | login and registration |
| `/verify` | enter the code from the email, resend the code |
| `/search?q=` | search across the whole site (search bar in the header) |
| `/account` | personal account: My Tickets, My Cards, Profile (logged-in users only) |
| `/admin` | admin panel (ADMIN only) |
| `*` | 404 page |

## Tables
The movie tables `users`, `movies`, `sessions`, `seats`, `bookings`, `payments` match the schema of the course assignment. New data is stored in separate tables with a 1:1 relationship:
- `user_credentials`: password hash (BCrypt) and role `CUSTOMER` or `ADMIN`;
- `movie_details`: description, poster, genre, release date, premiere.

Also added: `payment_cards`, `concert_payments`, `match_payments`, and `description` and `poster_url` columns in `concerts` and `matches`.

Added the `reviews` table (rating 1–5, comment, one record per user and event), `email_verifications` (code hash, expiry, number of attempts),
and in `user_credentials`: `email_verified`; in `concerts`: `duration_min` and `genre`; in `teams`: `logo_url`.

## Content
- **Movies**: real 2026 releases. Titles are the Russian distribution titles, and runtimes and release dates are taken from Wikipedia. Films not yet released ("The Hunger Games: Sunrise on the Reaping", "Avengers: Doomsday", "Dune: Part Three") appear in the "Coming Soon" section and are sold in pre-sale for their first days of release.
- **Concerts**: real artists (Dimash Kudaibergen, Kairat Nurtas, Roza Rymbayeva, A'Studio, Skryptonite, Imanbek, Jah Khalib, MiyaGi & Andy Panda, Max Korzh, Jony) and real venues in Almaty and Astana. Dates, prices, and programs for concerts are for training purposes and are not announcements of real concerts.
- **Matches**: KPL clubs with their real emblems. The match poster is built from the emblems of both teams against a photo of the home team's stadium.
- **Images** are in `frontend/public/images` (movie posters, artist photos, emblems, stadiums) and are taken from Wikipedia / Wikimedia Commons. They are used for educational purposes. Movie posters and club emblems belong to their copyright holders.
- Reviews in `data.sql` are written on behalf of test users so that the rating filter has something to check.

If an image fails to load, a gradient placeholder with the title is shown.
