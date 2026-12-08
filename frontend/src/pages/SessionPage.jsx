import { Link, useParams } from "react-router-dom";
import { getSession } from "../api";
import { useData } from "../useData";
import { formatDate, formatTime } from "../format";
import StatusMessage from "../components/StatusMessage";
import SeatBooking from "../components/SeatBooking";
import SessionTimes from "../components/SessionTimes";
import { t, translateTitle } from "../i18n";

function SessionPage() {
  const { id } = useParams();
  const { data: session, loading, error, reload } = useData(() => getSession(id), [id]);

  if (loading || error) {
    return <StatusMessage loading={loading} error={error} onRetry={reload} skeleton="page" />;
  }

  return (
    <section className="event-page">
      <Link className="back-button" to={`/movies/${session.movie.movieId}`}>{t("Back to movie")}</Link>
      <h2>{translateTitle(session.movie.title)}</h2>
      <p className="muted">
        {t("{date} at {time}, hall {n}", { date: formatDate(session.sessionDate), time: formatTime(session.sessionTime), n: session.hallNumber })}
      </p>
      <SessionTimes session={session} />
      <SeatBooking key={session.sessionId} category="cinema" eventId={session.sessionId} />
    </section>
  );
}

export default SessionPage;
