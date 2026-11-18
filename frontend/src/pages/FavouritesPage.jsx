import { Link } from "react-router-dom";
import { useFavourites } from "../FavouritesContext";
import { plural } from "../format";
import StatusMessage from "../components/StatusMessage";
import EventCard from "../components/EventCard";
import { t } from "../i18n";

const groups = [
  { type: "movie", title: "Movies" },
  { type: "concert", title: "Concerts" },
  { type: "match", title: "KPL matches" }
];

function FavouritesPage() {
  const { cards, loading, error, reload } = useFavourites();

  return (
    <section>
      <h2 className="page-title">{t("Favourites")}</h2>
      <StatusMessage loading={loading && cards.length === 0} error={error} onRetry={reload} skeleton="cards" />
      {!loading && !error && cards.length === 0 && (
        <div className="favourites-empty">
          <p>{t("Nothing here yet. Tap the heart on a movie, concert or match to save it.")}</p>
          <p>
            <Link className="primary-button" to="/">{t("Browse events")}</Link>
          </p>
        </div>
      )}
      {cards.length > 0 && (
        <p className="muted small" aria-live="polite">
          {cards.length} {plural(cards.length, ["event", "events"])}
        </p>
      )}
      {groups.map((group) => {
        const items = cards.filter((card) => card.type === group.type);
        if (items.length === 0) {
          return null;
        }
        return (
          <section key={group.type} className="search-group" aria-label={t(group.title)}>
            <div className="carousel-header">
              <h3>{t(group.title)} <span className="muted">{items.length}</span></h3>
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
    </section>
  );
}

export default FavouritesPage;
