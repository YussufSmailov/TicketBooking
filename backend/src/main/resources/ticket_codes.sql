-- QR codes of paid tickets. One random code per paid booking; used_at is set when the ticket is checked at the entrance.
-- Kept in a separate file with IF NOT EXISTS so it can also be added to an existing (production) database.
CREATE TABLE IF NOT EXISTS ticket_codes (
    ticket_id SERIAL PRIMARY KEY,
    event_type VARCHAR(10) NOT NULL CHECK (event_type IN ('cinema', 'concert', 'sport')),
    booking_id INT NOT NULL,
    code VARCHAR(40) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    used_at TIMESTAMP,
    checked_by INT REFERENCES users (user_id) ON DELETE SET NULL,
    UNIQUE (event_type, booking_id)
);
