import { useState, useMemo, lazy, Suspense } from "react";
import StatusMessage from "../components/StatusMessage";
import { t } from "../i18n";
import { seatLabel } from "../seats";
import { formatPrice } from "../format";

const Venue3D = lazy(() => import("../components/Venue3D"));

function generateMockSeats() {
  const seats = [];
  let id = 1;
  const rowSizes = [8, 10, 12, 14, 14, 16, 16, 18, 18, 20];
  const prices = [3500, 3200, 3000, 2800, 2500, 2200, 2000, 1800, 1500, 1200];
  for (let r = 0; r < rowSizes.length; r++) {
    const count = rowSizes[r];
    for (let s = 1; s <= count; s++) {
      const taken = Math.random() < 0.3;
      seats.push({
        id: id++,
        zone: null,
        row: r + 1,
        number: s,
        price: prices[r],
        status: taken ? "Booked" : "Available",
      });
    }
  }
  return seats;
}

const MOCK_SEATS = generateMockSeats();

function Demo3DPage() {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const seats = useMemo(() => MOCK_SEATS.map((seat) => ({ ...seat, label: seatLabel(null, `${seat.row}-${seat.number}`) })), []);

  function toggleSeat(seat) {
    setSelectedSeats((current) => {
      if (current.some((s) => s.id === seat.id)) {
        return current.filter((s) => s.id !== seat.id);
      }
      if (current.length >= 6) return current;
      return [...current, seat];
    });
  }

  return (
    <section className="event-page">
      <h2>{t("3D Cinema Hall Demo")}</h2>
      <p className="muted small">
        {t("Mock data: {n} seats available.", { n: seats.filter((s) => s.status === "Available").length })}
        {selectedSeats.length > 0 && ` ${t("Selected: {n}", { n: selectedSeats.length })}`}
      </p>
      <Suspense fallback={<StatusMessage loading={true} skeleton="block" />}>
        <Venue3D venue="cinema" seats={seats} selectedSeats={selectedSeats} onToggle={toggleSeat} />
      </Suspense>
      {selectedSeats.length > 0 && (
        <div className="booking-form" style={{ marginTop: 16 }}>
          <h3>{t("Selected seats")}</h3>
          <ul className="picked-seats">
            {selectedSeats.map((s) => (
              <li key={s.id} className="picked-seat">
                <span>{s.label}</span>
                <b>{formatPrice(s.price)}</b>
                <button type="button" className="icon-button picked-seat-remove" onClick={() => toggleSeat(s)} aria-label={t("Remove")}>✕</button>
              </li>
            ))}
          </ul>
          <p><b>{t("Total")}: {formatPrice(selectedSeats.reduce((sum, s) => sum + s.price, 0))}</b></p>
        </div>
      )}
    </section>
  );
}

export default Demo3DPage;
