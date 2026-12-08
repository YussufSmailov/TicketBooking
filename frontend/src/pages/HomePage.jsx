import { useState } from "react";
import { Link } from "react-router-dom";
import { getHome } from "../api";
import { useData } from "../useData";
import { formatDate, formatPrice, formatTime } from "../format";
import Carousel from "../components/Carousel";
import StatusMessage from "../components/StatusMessage";
import { cardLink } from "../components/EventCard";
import { MoodTiles } from "../components/MoodPicker";
import { t, translateSubtitle, translateTitle } from "../i18n";

const sectionTitles = {
  premieres: "Premieres",
  "new-movies": "Now showing",
  concerts: "Concerts",
  matches: "KPL matches",
  soon: "Coming soon"
};

function Showcase({ cards }) {
  const [index, setIndex] = useState(0);
  const card = cards[Math.min(index, cards.length - 1)];
  const image = card.posterUrl ? `url("${card.posterUrl}")` : "none";

  return (
    <section className="showcase" aria-label={t("Premieres")}>
      <div key={card.id} className="showcase-backdrop" style={{ "--hero-image": image }} aria-hidden="true"></div>
      <div key={`body-${card.id}`} className="showcase-body">
        <span className="hero-badge">{t("Premiere")}</span>
        <h2 className="showcase-title">{translateTitle(card.title)}</h2>
        <p className="showcase-meta">{translateSubtitle(card.subtitle)}</p>
        {card.date && (
          <p className="showcase-meta">
            {card.time
              ? t("Next session {date} at {time}", { date: formatDate(card.date), time: formatTime(card.time) })
              : t("Next session {date}", { date: formatDate(card.date) })}
          </p>
        )}
        <div className="showcase-actions">
          <Link className="primary-button showcase-buy" to={cardLink(card)}>{t("Buy ticket")}</Link>
          {card.minPrice !== null && card.minPrice !== undefined && (
            <span className="price-stub">{t("from {price}", { price: formatPrice(card.minPrice) })}</span>
          )}
        </div>
      </div>
      {card.posterUrl && <img key={`poster-${card.id}`} className="showcase-poster" src={card.posterUrl} alt="" />}
      {cards.length > 1 && (
        <ul className="showcase-picker" aria-label={t("Choose a premiere")}>
          {cards.map((item, i) => (
            <li key={`${item.type}-${item.id}`}>
              <button
                type="button"
                className={i === index ? "picker-thumb picker-thumb-active" : "picker-thumb"}
                aria-pressed={i === index}
                aria-label={translateTitle(item.title)}
                onClick={() => setIndex(i)}
              >
                {item.posterUrl ? <img src={item.posterUrl} alt="" loading="lazy" /> : <span>{translateTitle(item.title).slice(0, 1)}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function HomePage() {
  const { data, loading, error, reload } = useData(getHome, []);

  if (loading || error) {
    return (
      <>
        {loading && <div className="skeleton showcase-skeleton" aria-hidden="true"></div>}
        <div className="carousel">
          <StatusMessage loading={loading} error={error} onRetry={reload} skeleton="cards" />
        </div>
      </>
    );
  }

  const sections = data || [];
  const premieres = sections.find((section) => section.id === "premieres");
  const showcaseCards = premieres ? premieres.items.slice(0, 6) : [];

  return (
    <>
      {showcaseCards.length > 0 ? (
        <Showcase cards={showcaseCards} />
      ) : (
        <section className="hero">
          <h2>{t("Movies, concerts and KPL matches")}</h2>
          <p>{t("Pick an event and a seat. Your ticket appears in your account.")}</p>
        </section>
      )}

      {sections.slice(0, 1).map((section) => (
        <Carousel key={section.id} title={t(sectionTitles[section.id] || section.title)} cards={section.items} />
      ))}

      <MoodTiles />

      {sections.slice(1).map((section) => (
        <Carousel key={section.id} title={t(sectionTitles[section.id] || section.title)} cards={section.items} />
      ))}
    </>
  );
}

export default HomePage;
