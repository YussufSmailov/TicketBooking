import { Link } from "react-router-dom";
import Poster from "./Poster";
import MatchPoster from "./MatchPoster";
import FavouriteButton from "./FavouriteButton";
import { formatDate, formatPrice, formatRating, formatTime } from "../format";
import { t, translateSubtitle, translateTitle } from "../i18n";

export function cardLink(card) {
  if (card.type === "movie") return `/movies/${card.id}`;
  if (card.type === "concert") return `/concerts/${card.id}`;
  return `/matches/${card.id}`;
}

function EventCard({ card }) {
  const isMatch = card.type === "match" && (card.homeLogoUrl || card.awayLogoUrl);
  const teams = isMatch ? translateTitle(card.title).split(" — ") : [];
  const hasRating = card.rating !== null && card.rating !== undefined && card.reviewCount > 0;

  return (
    <div className="event-card-wrap">
      <Link className="event-card" to={cardLink(card)}>
        <div className="event-card-media">
          {isMatch ? (
            <MatchPoster
              homeName={teams[0]}
              awayName={teams[1] || ""}
              homeLogoUrl={card.homeLogoUrl}
              awayLogoUrl={card.awayLogoUrl}
              backgroundUrl={card.posterUrl}
            />
          ) : (
            <Poster url={card.posterUrl} title={translateTitle(card.title)} />
          )}
          {hasRating && (
            <span className="card-rating" aria-label={t("Rating {rating} out of 5", { rating: formatRating(card.rating) })}>
              <span aria-hidden="true">★</span> {formatRating(card.rating)}
            </span>
          )}
        </div>
        <div className="event-card-body">
          <b className="event-card-title">{translateTitle(card.title)}</b>
          {card.subtitle && <span className="muted small">{translateSubtitle(card.subtitle)}</span>}
          {card.date && (
            <span className="small">{formatDate(card.date)}{card.time ? `, ${formatTime(card.time)}` : ""}</span>
          )}
          {card.minPrice !== null && card.minPrice !== undefined && (
            <span className="event-card-price price-stub">{t("from {price}", { price: formatPrice(card.minPrice) })}</span>
          )}
        </div>
      </Link>
      <FavouriteButton type={card.type} id={card.id} title={translateTitle(card.title)} className="card-favourite" />
    </div>
  );
}

export default EventCard;
