import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMatch } from "../api";
import { useData } from "../useData";
import { formatDate, formatTime } from "../format";
import StatusMessage from "../components/StatusMessage";
import SeatBooking from "../components/SeatBooking";
import MatchPoster from "../components/MatchPoster";
import Reviews from "../components/Reviews";
import FavouriteButton from "../components/FavouriteButton";
import { RatingBadge } from "../components/Stars";
import { t, translateSubtitle, translateContent, translateTitle } from "../i18n";

function MatchPage() {
  const { id } = useParams();
  const { data: match, loading, error, reload } = useData(() => getMatch(id), [id]);
  const [summary, setSummary] = useState(null);

  if (loading || error) {
    return <StatusMessage loading={loading} error={error} onRetry={reload} skeleton="page" />;
  }

  return (
    <section className="event-page">
      <Link className="back-button" to="/sport">{t("All matches")}</Link>
      <div className="event-header event-header-match" style={{ "--backdrop": match.posterUrl ? `url("${match.posterUrl}")` : "none" }}>
        <MatchPoster
          homeName={translateContent(match.homeTeam.name)}
          awayName={translateContent(match.awayTeam.name)}
          homeLogoUrl={match.homeTeam.logoUrl}
          awayLogoUrl={match.awayTeam.logoUrl}
          backgroundUrl={match.posterUrl}
          className="event-poster"
        />
        <div className="event-header-info">
          <h2>{translateContent(match.homeTeam.name)} — {translateContent(match.awayTeam.name)}</h2>
          <p className="muted">{translateContent(match.tournament)}{match.roundName ? `, ${translateSubtitle(match.roundName)}` : ""}</p>
          <p className="muted">
            {translateContent(match.homeTeam.stadium)}, {t("{date} at {time}", { date: formatDate(match.matchDate), time: formatTime(match.matchTime) })}
          </p>
          <div className="event-actions">
            <FavouriteButton type="match" id={match.matchId} title={translateTitle(`${match.homeTeam.name} — ${match.awayTeam.name}`)} withText />
          </div>
          <RatingBadge
            rating={summary ? summary.average : match.rating}
            count={summary ? summary.count : match.reviewCount}
            href="#reviews"
          />
          {match.description && <p className="event-description">{translateContent(match.description)}</p>}
        </div>
      </div>
      <SeatBooking key={id} category="sport" eventId={match.matchId} />
      <Reviews eventType="match" eventId={match.matchId} onSummary={setSummary} />
    </section>
  );
}

export default MatchPage;
