import { getConcerts } from "../api";
import { useData } from "../useData";
import { useFilters } from "../useFilters";
import { formatDuration } from "../format";
import { todayString } from "../validation";
import StatusMessage from "../components/StatusMessage";
import EventCard from "../components/EventCard";
import FilterBar, { ratingOptions } from "../components/FilterBar";
import { t, translateContent } from "../i18n";

const lengths = {
  short: { minDuration: "", maxDuration: 120 },
  long: { minDuration: 121, maxDuration: "" }
};

function concertCard(concert) {
  const duration = concert.durationMin ? ` · ${formatDuration(concert.durationMin)}` : "";
  return {
    type: "concert",
    id: concert.concertId,
    title: concert.artist,
    subtitle: `${translateContent(concert.title)} · ${translateContent(concert.venue)}, ${translateContent(concert.city)}${duration}`,
    posterUrl: concert.posterUrl,
    date: concert.concertDate,
    time: concert.concertTime,
    minPrice: null,
    rating: concert.rating,
    reviewCount: concert.reviewCount
  };
}

function ConcertListPage() {
  const { filters, setFilter, reset, active, key } = useFilters(["q", "city", "genre", "rating", "length", "from", "to", "sort"]);
  const all = useData(() => getConcerts(), []);
  const length = lengths[filters.length] || {};
  const { data, loading, error, reload } = useData(() => getConcerts({
    q: filters.q,
    city: filters.city,
    genre: filters.genre,
    minRating: filters.rating,
    minDuration: length.minDuration,
    maxDuration: length.maxDuration,
    dateFrom: filters.from,
    dateTo: filters.to,
    sort: filters.sort
  }), [key]);
  const concerts = data || [];

  const allConcerts = all.data || [];
  const cities = [...new Set(allConcerts.map((concert) => concert.city))].sort();
  const genres = [...new Set(allConcerts.map((concert) => concert.genre).filter(Boolean))].sort();
  const fields = [
    { name: "city", label: "City", options: [{ value: "", label: "All cities" }, ...cities.map((city) => ({ value: city, label: city }))] },
    { name: "genre", label: "Genre", options: [{ value: "", label: "All genres" }, ...genres.map((genre) => ({ value: genre, label: genre }))] },
    { name: "rating", label: "Rating", options: ratingOptions },
    {
      name: "length", label: "Duration", options: [
        { value: "", label: "Any" },
        { value: "short", label: "Under 2 hours" },
        { value: "long", label: "Over 2 hours" }
      ]
    },
    { name: "from", label: "From", type: "date", min: todayString() },
    { name: "to", label: "To", type: "date", min: filters.from || todayString() },
    {
      name: "sort", label: "Sort by", options: [
        { value: "", label: "Date" },
        { value: "rating", label: "Rating" },
        { value: "duration", label: "Shortest first" },
        { value: "durationDesc", label: "Longest first" }
      ]
    }
  ];

  return (
    <section>
      <h2 className="page-title">{t("Concerts")}</h2>
      <FilterBar
        filters={filters}
        setFilter={setFilter}
        reset={reset}
        active={active}
        searchPlaceholder="Artist, venue, city"
        fields={fields}
        count={concerts.length}
        loading={loading}
      />
      <StatusMessage
        loading={loading && !data}
        error={error}
        onRetry={reload}
        skeleton="cards"
        empty={!loading && !error && concerts.length === 0}
        emptyText={active ? t("No concerts match these filters.") : t("No concerts yet.")}
      />
      <ul className={loading ? "card-grid card-grid-loading" : "card-grid"}>
        {concerts.map((concert) => (
          <li key={concert.concertId}>
            <EventCard card={concertCard(concert)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ConcertListPage;
