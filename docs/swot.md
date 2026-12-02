# SWOT Analysis

## Strengths

- Movies, concerts and KPL: one account, checkout and ticket history; separate seat maps.
- 10-minute seat reservations help prevent double booking. Paid tickets appear in My Tickets and are emailed.
- Real email delivery via SMTP to Gmail for verification codes and tickets.
- Kazakh, Russian and English interface.
- Paid-ticket reviews, favourites, achievements, viewing history and mood-based picks.
- Admin panel for managing events, sessions, seat groups and prices.
- Spring Boot, React and PostgreSQL; hashed passwords, JWT, email verification and server-side admin access checks.
- 83 backend tests passed (20 in Week 10).

## Weaknesses

- Simulated payments with test cards only; no real payment provider.
- Default startup resets the schema and shutdown removes non-demo users, risking loss of registrations, bookings and reviews.
- Seed event dates become outdated, so demo data needs refreshing.
- Repeated movie queries (N+1 pattern) may slow down a larger catalogue.
- No automated frontend tests; React pages are checked manually.

## Opportunities

- Use the deployed website and real email delivery for a live demo on phones.
- Connect a local payment provider in sandbox mode.
- Add QR tickets and single-use entry validation.
- Personalise recommendations using reviews, favourites, history and mood picks.
- Add browser-based frontend and end-to-end tests.
- Use the project as a portfolio piece or pilot for a local cinema or club.
- Create an installable web app with event reminders.

## Threats

- Established competitors such as Ticketon and Kino.kz have user trust and venue contracts.
- Real payments and personal data bring security and legal requirements in Kazakhstan.
- Gmail sending limits and spam filters may stop verification emails.
- Hosting may sleep, slow down or run out of credit during grading.
- Dependence on hosting, email and future payment providers.
- Limited time before the final to fix issues, refresh data, test and finish the report.
