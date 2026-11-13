import { Link, useSearchParams } from "react-router-dom";
import { searchEvents } from "../api";
import { useData } from "../useData";
import { plural } from "../format";
import StatusMessage from "../components/StatusMessage";
import EventCard from "../components/EventCard";
import { t } from "../i18n";

const groups = [
  { type: "movie", title: "Movies", link: "/cinema" },
  { type: "concert", title: "Concerts", link: "/concerts" },
  { type: "match", title: "KPL matches", link: "/sport" }
];

function SearchPage() {
  const [params] = useSearchParams();
  const query = (params.get("q") || "").trim();
  const tooShort = query.length < 2;
  const { data, loading, error, reload } = useData(
    () => (tooShort ? Promise.resolve([]) : searchEvents(query)),
    [query]
  );
  const cards = data || [];

  return (
    <section>
      <h2 className="page-title">{tooShort ? t("Search") : t("Search: \"{query}\"", { query })}</h2>
      {tooShort ? (
        <p className="muted">{t("Type at least 2 characters in the search bar: a movie title, artist, team or city.")}</p>
      ) : (
        <>
          <StatusMessage
            loading={loading}
            error={error}
            onRetry={reload}
            skeleton="cards"
            empty={!loading && !error && cards.length === 0}
            emptyText={t("Nothing found for \"{query}\". Check the spelling or try searching by city.", { query })}
          />
          {!loading && cards.length > 0 && (
            <p className="muted small" aria-live="polite">
              {t("Found: {count} {word}", { count: cards.length, word: plural(cards.length, ["event", "events"]) })}
            </p>
          )}
          {!loading && groups.map((group) => {
            const items = cards.filter((card) => card.type === group.type);
            if (items.length === 0) {
              return null;
            }
            return (
              <section key={group.type} className="search-group" aria-label={t(group.title)}>
                <div className="carousel-header">
                  <h3>{t(group.title)} <span className="muted">{items.length}</span></h3>
                  <Link className="link-button" to={`${group.link}?q=${encodeURIComponent(query)}`}>{t("Section filters")}</Link>
                </div>
                <ul className="card-grid">
                  {items.map((card) => (
                    <li key={`${card.type}-${card.id}`}>
                      <EventCard card={card} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </section>
  );
}

export default SearchPage;
