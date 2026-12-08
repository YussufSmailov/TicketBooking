import { useRef, useState } from "react";
import { checkTicket } from "./adminApi";
import { formatDate, formatTime } from "../format";
import { seatLabel } from "../seats";
import { formatUsedAt } from "../components/TicketQr";
import { t, translateTitle } from "../i18n";

const resultTitles = {
  VALID: "Ticket is valid — let the guest in",
  ALREADY_USED: "Ticket has already been used",
  CANCELLED: "Ticket is cancelled",
  EVENT_PASSED: "The event has already taken place"
};

// Entrance check. A QR scanner (or a phone scanner app) types the code into the field and presses Enter.
function TicketCheckAdmin() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const input = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const value = code.trim();
    if (!value || checking) {
      return;
    }
    setChecking(true);
    setError("");
    setResult(null);
    try {
      setResult(await checkTicket(value));
    } catch (e) {
      if (e.status === 409 && e.data && e.data.result) {
        setResult(e.data);
      } else {
        setError(e.message);
      }
    } finally {
      setChecking(false);
      setCode("");
      if (input.current) {
        input.current.focus();
      }
    }
  }

  const valid = result && result.result === "VALID";

  return (
    <div className="admin-section">
      <h3>{t("Ticket check")}</h3>
      <p>{t("Scan the QR code of the ticket or type the code. A ticket can be used only once.")}</p>
      <form className="admin-form ticket-check-form" onSubmit={handleSubmit}>
        <label>
          {t("Ticket code")}
          <input
            ref={input}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
            autoComplete="off"
            spellCheck="false"
            maxLength={40}
            required
          />
        </label>
        <button className="primary-button" type="submit" disabled={checking}>
          {checking ? t("Checking...") : t("Check ticket")}
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {result && (
        <div className={valid ? "ticket-check-result ticket-check-valid" : "ticket-check-result ticket-check-invalid"} role="status">
          <strong>{t(resultTitles[result.result] || result.message)}</strong>
          <span>{t("No.")} {result.ticketNumber}</span>
          <span>{translateTitle(result.eventTitle)}</span>
          <span>{formatDate(result.eventDate)}, {formatTime(result.eventTime)}</span>
          <span>{seatLabel(result.zone, result.seatNumber)}</span>
          <span>{t("Guest")}: {result.holderName}</span>
          {result.usedAt && (
            <span>{valid ? t("Checked in: {time}", { time: formatUsedAt(result.usedAt) }) : t("Used: {time}", { time: formatUsedAt(result.usedAt) })}</span>
          )}
        </div>
      )}
    </div>
  );
}

export default TicketCheckAdmin;
