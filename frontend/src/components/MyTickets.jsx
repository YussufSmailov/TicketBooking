import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusMessage from "./StatusMessage";
import PaymentModal from "./PaymentModal";
import TicketQr from "./TicketQr";
import { cancelMyBooking, getMyBookings } from "../api";
import { useData } from "../useData";
import { formatDate, formatPrice, formatTime } from "../format";
import { seatLabel } from "../seats";
import { t, translateSubtitle, translateTitle } from "../i18n";

const typeNames = { cinema: "Movie", concert: "Concert", sport: "KPL match" };


const statusNames = {
  Pending: "Awaiting payment",
  Confirmed: "Paid",
  Cancelled: "Cancelled"
};

function eventLink(ticket) {
  if (ticket.type === "cinema") return `/sessions/${ticket.eventId}`;
  if (ticket.type === "concert") return `/concerts/${ticket.eventId}`;
  return `/matches/${ticket.eventId}`;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(field);
  if (!copied) {
    throw new Error("Copy failed");
  }
}

function MyTickets() {
  const { data, loading, error, reload } = useData(getMyBookings, []);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const [payingTicket, setPayingTicket] = useState(null);
  const [paidOnly, setPaidOnly] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  const tickets = data || [];
  const shownTickets = paidOnly ? tickets.filter((ticket) => ticket.status === "Confirmed") : tickets;

  useEffect(() => {
    if (!copiedKey) {
      return undefined;
    }
    const timer = setTimeout(() => setCopiedKey(null), 2500);
    return () => clearTimeout(timer);
  }, [copiedKey]);

  async function handleCopy(ticket) {
    try {
      await copyText(ticket.ticketNumber);
      setCopiedKey(`${ticket.type}-${ticket.bookingId}`);
      setActionError("");
    } catch {
      setActionError(t("Could not copy the number. Please select it and copy it manually."));
    }
  }

  function pendingGroup(ticket) {
    return tickets.filter((item) => item.status === "Pending" && item.type === ticket.type && item.eventId === ticket.eventId);
  }

  function startPayment(ticket) {
    const group = pendingGroup(ticket);
    setPayingTicket({
      type: ticket.type,
      bookingIds: group.map((item) => item.bookingId),
      lines: group.map((item) => `${translateTitle(item.eventTitle)}, ${seatLabel(item.zone, item.seatNumber)}`),
      total: group.reduce((sum, item) => sum + Number(item.price), 0)
    });
  }

  async function handleCancel(ticket) {
    if (!window.confirm(t("Cancel the booking for \"{title}\"?", { title: translateTitle(ticket.eventTitle) }))) {
      return;
    }
    setActionError("");
    setMessage("");
    try {
      await cancelMyBooking(ticket.type, ticket.bookingId);
      setMessage(t("Booking cancelled, the seat is free again."));
      reload();
    } catch (e) {
      setActionError(e.message);
    }
  }

  function handlePaid(result) {
    setPayingTicket(null);
    if (result.paymentStatus === "Paid") {
      setMessage(t(result.message));
      setActionError("");
    } else {
      setActionError(t(result.message));
      setMessage("");
    }
    reload();
  }

  return (
    <div className="account-section">
      {message && <p className="success" role="status">{message}</p>}
      {actionError && <p className="error-box" role="alert">{actionError}</p>}
      {tickets.length > 0 && (
        <div className="ticket-filter">
          <label className="checkbox-row">
            <input type="checkbox" checked={paidOnly} onChange={(e) => setPaidOnly(e.target.checked)} />
            {t("Paid only")}
          </label>
          <span className="muted small" aria-live="polite">
            {t("Showing {shown} of {total}", { shown: shownTickets.length, total: tickets.length })}
          </span>
        </div>
      )}
      <StatusMessage
        loading={loading}
        error={error}
        empty={!loading && shownTickets.length === 0}
        emptyText={tickets.length > 0 ? t("No paid tickets yet.") : t("No tickets yet. Pick an event on the home page.")}
      />
      <ul className="ticket-list">
        {shownTickets.map((ticket) => (
          <li key={`${ticket.type}-${ticket.bookingId}`} className={`ticket ticket-${ticket.status.toLowerCase()}`}>
            <div className="ticket-main">
              <span className="ticket-type">{t(typeNames[ticket.type])}</span>
              <Link to={eventLink(ticket)} className="ticket-title">{translateTitle(ticket.eventTitle)}</Link>
              <span className="muted">
                {t("{date} at {time}", { date: formatDate(ticket.eventDate), time: formatTime(ticket.eventTime) })}, {translateSubtitle(ticket.place)}
              </span>
              <span>{seatLabel(ticket.zone, ticket.seatNumber)} · {formatPrice(ticket.price)}</span>
            </div>
            <div className="ticket-side">
              <span className={`status-badge status-${ticket.status.toLowerCase()}`}>{t(statusNames[ticket.status])}</span>
              {ticket.ticketNumber && (
                <span className="ticket-number" aria-label={t("E-ticket number")}>{t("No.")} {ticket.ticketNumber}</span>
              )}
              {ticket.status === "Confirmed" && ticket.qrCode && (
                <TicketQr code={ticket.qrCode} usedAt={ticket.ticketUsedAt} />
              )}
              {ticket.status === "Confirmed" && ticket.ticketNumber && (
                <div className="ticket-copy">
                  <button type="button" className="secondary-button" onClick={() => handleCopy(ticket)}>
                    {t("Copy ticket number")}
                  </button>
                  <span className="copy-message" role="status">
                    {copiedKey === `${ticket.type}-${ticket.bookingId}` ? t("Number copied") : ""}
                  </span>
                </div>
              )}
              <div className="admin-buttons">
                {ticket.status === "Pending" && (
                  <button className="primary-button" onClick={() => startPayment(ticket)}>
                    {pendingGroup(ticket).length > 1 ? t("Pay for all ({n})", { n: pendingGroup(ticket).length }) : t("Pay")}
                  </button>
                )}
                {ticket.status !== "Cancelled" && (
                  <button className="danger-button" onClick={() => handleCancel(ticket)}>{t("Cancel")}</button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {payingTicket && (
        <PaymentModal
          type={payingTicket.type}
          bookingIds={payingTicket.bookingIds}
          lines={payingTicket.lines}
          total={payingTicket.total}
          onFinished={handlePaid}
          onClose={() => setPayingTicket(null)}
        />
      )}
    </div>
  );
}

export default MyTickets;
