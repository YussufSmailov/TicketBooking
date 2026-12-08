import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getConcert } from "../api";
import { useData } from "../useData";
import { formatDate, formatDuration, formatTime } from "../format";
import StatusMessage from "../components/StatusMessage";
import SeatBooking from "../components/SeatBooking";
import Poster from "../components/Poster";
import Reviews from "../components/Reviews";
import FavouriteButton from "../components/FavouriteButton";
import { RatingBadge } from "../components/Stars";
import { t, translateContent, translateTitle } from "../i18n";

function ConcertPage() {
  const { id } = useParams();
  const { data: concert, loading, error, reload } = useData(() => getConcert(id), [id]);
  const [summary, setSummary] = useState(null);

  if (loading || error) {
    return <StatusMessage loading={loading} error={error} onRetry={reload} skeleton="page" />;
  }

  return (
    <section className="event-page">
      <Link className="back-button" to="/concerts">{t("All concerts")}</Link>
      <div className="event-header" style={{ "--backdrop": concert.posterUrl ? `url("${concert.posterUrl}")` : "none" }}>
        <Poster url={concert.posterUrl} title={translateTitle(concert.artist)} className="event-poster" />
        <div className="event-header-info">
          <h2>{translateTitle(concert.artist)}</h2>
          <p className="muted">{translateContent(concert.title)}{concert.genre ? ` · ${translateContent(concert.genre)}` : ""}</p>
          <p className="muted">
            {translateContent(concert.venue)}, {translateContent(concert.city)}, {t("{date} at {time}", { date: formatDate(concert.concertDate), time: formatTime(concert.concertTime) })}
            {concert.durationMin ? ` · ${formatDuration(concert.durationMin)}` : ""}
          </p>
          <div className="event-actions">
            <FavouriteButton type="concert" id={concert.concertId} title={translateTitle(concert.artist)} withText />
          </div>
          <RatingBadge
            rating={summary ? summary.average : concert.rating}
            count={summary ? summary.count : concert.reviewCount}
            href="#reviews"
          />
          {concert.description && <p className="event-description">{translateContent(concert.description)}</p>}
        </div>
      </div>
      <SeatBooking key={id} category="concert" eventId={concert.concertId} />
      <Reviews eventType="concert" eventId={concert.concertId} onSummary={setSummary} />
    </section>
  );
}

export default ConcertPage;
