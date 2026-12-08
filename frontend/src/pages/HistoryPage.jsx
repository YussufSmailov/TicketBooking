import { useState } from "react";
import { Link } from "react-router-dom";
import { getHistory } from "../api";
import { useData } from "../useData";
import StatusMessage from "../components/StatusMessage";
import MatchPoster from "../components/MatchPoster";
import Poster from "../components/Poster";
import { Stars } from "../components/Stars";
import { formatDay, formatMonthYear, formatPrice, formatTime, plural } from "../format";
import { seatLabel } from "../seats";
import { t, translateSubtitle, translateContent, translateTitle } from "../i18n";

const kinds = [
  { id: "all", label: "Everything" },
  { id: "movie", label: "Movies" },
  { id: "concert", label: "Concerts" },
  { id: "match", label: "Matches" }
];

const typeNames = { movie: "Movie", concert: "Concert", match: "KPL match" };

function eventLink(event) {
  if (event.type === "movie") return `/movies/${event.eventId}`;
  if (event.type === "concert") return `/concerts/${event.eventId}`;
  return `/matches/${event.eventId}`;
}

function seatText(seat) {
  const parts = seat.split(" ");
  if (parts.length === 1) return seatLabel(null, seat);
  const number = parts.pop();
  return seatLabel(parts.join(" "), number);
}

function JourneyTicket({ event }) {
  const day = formatDay(event.date);
  const teams = event.type === "match" ? translateTitle(event.title).split(" — ") : [];
  return (
    <article className={`journey-ticket journey-${event.type}`}>
      <Link to={eventLink(event)} className="journey-media" tabIndex={-1} aria-hidden="true">
        {event.type === "match" ? (
          <MatchPoster
            homeName={teams[0]}
            awayName={teams[1] || ""}
            homeLogoUrl={event.homeLogoUrl}
            awayLogoUrl={event.awayLogoUrl}
            backgroundUrl={event.posterUrl}
          />
        ) : (
          <Poster url={event.posterUrl} title={translateTitle(event.title)} />
        )}
      </Link>
      <div className="journey-main">
        <span className="journey-type">{t(typeNames[event.type])}</span>
        <h3><Link to={eventLink(event)}>{translateTitle(event.title)}</Link></h3>
        {event.subtitle && <p className="journey-sub">{translateSubtitle(event.subtitle)}</p>}
        <p className="journey-place">{translateSubtitle(event.place)}{event.city ? `, ${translateContent(event.city)}` : ""}</p>
        <p className="journey-seats">{event.seats.map(seatText).join("; ")}</p>
        <div className="journey-foot">
          <span className="journey-spent">{formatPrice(event.spent)}</span>
          {event.past && (event.myRating ? (
            <span className="journey-rating" aria-label={t("Your rating: {n} out of 5", { n: event.myRating })}>
              <Stars value={event.myRating} />
            </span>
          ) : (
            <Link className="journey-rate" to={`${eventLink(event)}#reviews`}>{t("Rate it")}</Link>
          ))}
        </div>
      </div>
      <div className="journey-stub" aria-label={`${day.day} ${day.month} ${day.year}, ${formatTime(event.time)}`}>
        <b>{day.day}</b>
        <span>{day.month}</span>
        <span className="journey-time">{formatTime(event.time)}</span>
      </div>
    </article>
  );
}

function groupByMonth(events) {
  const years = [];
  events.forEach((event) => {
    const [year, month] = event.date.split("-").map(Number);
    let yearGroup = years.find((item) => item.year === year);
    if (!yearGroup) {
      yearGroup = { year, months: [] };
      years.push(yearGroup);
    }
    let monthGroup = yearGroup.months.find((item) => item.month === month);
    if (!monthGroup) {
      monthGroup = { month, events: [] };
      yearGroup.months.push(monthGroup);
    }
    monthGroup.events.push(event);
  });
  return years;
}

function HistoryPage() {
  const { data, loading, error, reload } = useData(getHistory, []);
  const [kind, setKind] = useState("all");

  if (loading || error) {
    return <StatusMessage loading={loading} error={error} onRetry={reload} skeleton="page" />;
  }

  const all = data || [];
  const visible = kind === "all" ? all : all.filter((event) => event.type === kind);
  const past = visible.filter((event) => event.past);
  const upcoming = visible.filter((event) => !event.past).reverse();
  const attended = all.filter((event) => event.past);
  const cities = new Set(attended.map((event) => event.city || "Almaty"));
  const spent = all.reduce((sum, event) => sum + Number(event.spent), 0);
  const stats = [
    { value: attended.length, label: plural(attended.length, ["event attended", "events attended"]) },
    { value: attended.filter((event) => event.type === "movie").length, label: plural(attended.filter((event) => event.type === "movie").length, ["film", "films"]) },
    { value: attended.filter((event) => event.type === "concert").length, label: plural(attended.filter((event) => event.type === "concert").length, ["concert", "concerts"]) },
    { value: attended.filter((event) => event.type === "match").length, label: plural(attended.filter((event) => event.type === "match").length, ["match", "matches"]) },
    { value: cities.size, label: plural(cities.size, ["city", "cities"]) },
    { value: formatPrice(spent), label: t("spent on tickets") }
  ];

  return (
    <section className="journey-page">
      <header className="journey-head">
        <h2 className="page-title">{t("My journey")}</h2>
        <p className="muted">{t("Every film, concert and match you have been to, in one place.")}</p>
      </header>

      {all.length === 0 ? (
        <div className="state-box">
          <span className="state-icon" aria-hidden="true">🎟️</span>
          <p className="muted">{t("Your journey starts with your first ticket.")}</p>
          <Link className="primary-button" to="/">{t("Find an event")}</Link>
        </div>
      ) : (
        <>
          <dl className="journey-stats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="tabs" role="tablist" aria-label={t("Show")}>
            {kinds.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={kind === item.id}
                className={kind === item.id ? "tab tab-active" : "tab"}
                onClick={() => setKind(item.id)}
              >
                {t(item.label)}
              </button>
            ))}
          </div>

          {upcoming.length > 0 && (
            <section className="journey-upcoming" aria-labelledby="upcoming-title">
              <h3 id="upcoming-title" className="journey-section-title">{t("Coming up")}</h3>
              <div className="journey-list">
                {upcoming.map((event) => (
                  <JourneyTicket key={`${event.type}-${event.eventId}-${event.date}-${event.time}`} event={event} />
                ))}
              </div>
            </section>
          )}

          {past.length === 0 ? (
            <p className="muted journey-none">{t("Nothing here yet.")}</p>
          ) : (
            <div className="timeline">
              {groupByMonth(past).map((yearGroup) => (
                <section key={yearGroup.year} className="timeline-year" aria-label={String(yearGroup.year)}>
                  <h3 className="timeline-year-label">{yearGroup.year}</h3>
                  {yearGroup.months.map((monthGroup) => (
                    <div key={monthGroup.month} className="timeline-month">
                      <h4 className="timeline-month-label">{formatMonthYear(yearGroup.year, monthGroup.month - 1)}</h4>
                      <div className="journey-list">
                        {monthGroup.events.map((event) => (
                          <div key={`${event.type}-${event.eventId}-${event.date}-${event.time}`} className="timeline-item">
                            <JourneyTicket event={event} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default HistoryPage;
