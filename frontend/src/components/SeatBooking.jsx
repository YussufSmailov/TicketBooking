import { useEffect, useState, lazy, Suspense } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import BookingForm from "./BookingForm";
import CinemaHall from "./CinemaHall";
import StadiumMap from "./StadiumMap";
import ConcertHall from "./ConcertHall";
import StatusMessage from "./StatusMessage";
import { useAuth } from "../AuthContext";
import { useData } from "../useData";
import { getSeats } from "../api";
import { isFree } from "../seats";
import { plural } from "../format";
import { t } from "../i18n";

const CinemaHall3D = lazy(() => import("./CinemaHall3D"));

export const MAX_SEATS = 6;

function SeatBooking({ category, eventId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [limitMessage, setLimitMessage] = useState("");
  const [inCheckout, setInCheckout] = useState(false);
  const [view3D, setView3D] = useState(category === "cinema");
  const seats = useData(() => getSeats(category, eventId), [category, eventId]);

  useEffect(() => {
    if (!seats.data || inCheckout) {
      return;
    }
    setSelectedSeats((current) => current.filter((picked) => {
      const fresh = seats.data.find((seat) => seat.id === picked.id);
      return fresh && isFree(fresh);
    }));
  }, [seats.data, inCheckout]);

  function toggleSeat(seat) {
    setSuccessMessage("");
    setErrorMessage("");
    setSelectedSeats((current) => {
      if (current.some((picked) => picked.id === seat.id)) {
        setLimitMessage("");
        return current.filter((picked) => picked.id !== seat.id);
      }
      if (current.length >= MAX_SEATS) {
        setLimitMessage(t("You can add at most {n} seats to one order.", { n: MAX_SEATS }));
        return current;
      }
      setLimitMessage("");
      return [...current, seat];
    });
  }

  function handleFinished(result, seatCount) {
    setSelectedSeats([]);
    setInCheckout(false);
    seats.reload();
    if (result === null) {
      setSuccessMessage("");
      setErrorMessage(seatCount === 1 ? t("Payment not completed. Your seat is held for 10 minutes — you can pay in your account.") : t("Payment not completed. Your seats are held for 10 minutes — you can pay in your account."));
      return;
    }
    if (result.paymentStatus === "Paid") {
      setErrorMessage("");
      const numbers = result.ticketNumbers.join(", ");
      setSuccessMessage(t("Paid! {count} {word}: No. {numbers}. You can find them in your account.", { count: result.ticketNumbers.length, word: plural(result.ticketNumbers.length, ["ticket", "tickets"]), numbers }));
    } else {
      setSuccessMessage("");
      setErrorMessage(t(result.message));
    }
  }

  function goToLogin() {
    navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
  }

  if (seats.loading && !seats.data) {
    return <StatusMessage loading={true} skeleton="page" />;
  }
  if (seats.error) {
    return <StatusMessage error={seats.error} onRetry={seats.reload} />;
  }

  const seatList = seats.data || [];
  if (seatList.length === 0) {
    return <StatusMessage empty={true} emptyText={t("Seats for this event have not been added yet.")} />;
  }

  return (
    <>
      {successMessage && <p className="success" role="status">{successMessage}</p>}
      {errorMessage && <p className="error-box" role="alert">{errorMessage}</p>}
      <p className="muted small">{t("Click seats to select them — up to {n} seats per order. Click again to deselect.", { n: MAX_SEATS })}</p>
      {category === "cinema" && (
        <>
          <div className="view-toggle">
            <button type="button" className={view3D ? "view-active" : ""} onClick={() => setView3D(true)}>3D</button>
            <button type="button" className={!view3D ? "view-active" : ""} onClick={() => setView3D(false)}>2D</button>
          </div>
          {view3D ? (
            <Suspense fallback={<StatusMessage loading={true} skeleton="block" />}>
              <CinemaHall3D seats={seatList} selectedSeats={selectedSeats} onToggle={toggleSeat} />
            </Suspense>
          ) : (
            <CinemaHall seats={seatList} selectedSeats={selectedSeats} onToggle={toggleSeat} />
          )}
        </>
      )}
      {category === "sport" && <StadiumMap seats={seatList} selectedSeats={selectedSeats} onToggle={toggleSeat} />}
      {category === "concert" && <ConcertHall seats={seatList} selectedSeats={selectedSeats} onToggle={toggleSeat} />}
      {limitMessage && <p className="error" role="alert">{limitMessage}</p>}
      {selectedSeats.length > 0 && (
        <BookingForm
          category={category}
          seats={selectedSeats}
          user={user}
          onRemove={toggleSeat}
          onCheckout={setInCheckout}
          onFinished={handleFinished}
          onNeedLogin={goToLogin}
          onSeatsChanged={seats.reload}
        />
      )}
    </>
  );
}

export default SeatBooking;
