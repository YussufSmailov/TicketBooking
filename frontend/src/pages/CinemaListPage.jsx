import { getMovies } from "../api";
import { useData } from "../useData";
import { useFilters } from "../useFilters";
import { formatDate } from "../format";
import { todayString } from "../validation";
import StatusMessage from "../components/StatusMessage";
import EventCard from "../components/EventCard";
import FilterBar, { ratingOptions } from "../components/FilterBar";
import { MoodChips } from "../components/MoodPicker";
import { findMood } from "../moods";
import { t, translateSubtitle, translateTitle, getLang } from "../i18n";

const lengths = {
  short: { minDuration: "", maxDuration: 105 },
  medium: { minDuration: 106, maxDuration: 140 },
  long: { minDuration: 141, maxDuration: "" }
};

function movieCard(movie) {
  const details = movie.details || {};
  return {
    type: "movie",
    id: movie.movieId,
    title: movie.title,
    subtitle: translateSubtitle(`${details.genre || "Movie"}, ${movie.durationMin} min, ${movie.ageRating}`),
    posterUrl: details.posterUrl,
    date: null,
    minPrice: null,
    rating: movie.rating,
    reviewCount: movie.reviewCount
  };
}

function nextDays(count) {
  const days = [];
  const [year, month, day] = todayString().split("-").map(Number);
  for (let i = 0; i < count; i++) {
    const date = new Date(year, month - 1, day + i);
    const text = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    days.push({ value: text, label: i === 0 ? t("Today, {date}", { date: formatDate(text) }) : i === 1 ? t("Tomorrow, {date}", { date: formatDate(text) }) : formatDate(text) });
  }
  return days;
}

function CinemaListPage() {
  const { filters, setFilter, reset, active, key } = useFilters(["q", "mood", "genre", "rating", "length", "date", "sort"]);
  const allMovies = useData(() => getMovies(), []);
  const length = lengths[filters.length] || {};
  const { data, loading, error, reload } = useData(() => getMovies({
    q: filters.q,
    mood: filters.mood,
    genre: filters.genre,
    minRating: filters.rating,
    minDuration: length.minDuration,
    maxDuration: length.maxDuration,
    date: filters.date,
    sort: filters.sort
  }), [key]);
  const movies = filters.sort === "title"
    ? [...(data || [])].sort((a, b) => translateTitle(a.title).localeCompare(translateTitle(b.title), getLang()))
    : data || [];

  const genres = [...new Set((allMovies.data || []).map((movie) => movie.details && movie.details.genre).filter(Boolean))].sort();
  const fields = [
    { name: "genre", label: "Genre", options: [{ value: "", label: "All genres" }, ...genres.map((genre) => ({ value: genre, label: genre }))] },
    { name: "rating", label: "Rating", options: ratingOptions },
    {
      name: "length", label: "Duration", options: [
        { value: "", label: "Any" },
        { value: "short", label: "Under 1 h 45 min" },
        { value: "medium", label: "1 h 45 min – 2 h 20 min" },
        { value: "long", label: "Over 2 h 20 min" }
      ]
    },
    { name: "date", label: "Session date", options: [{ value: "", label: "Any day" }, ...nextDays(14)] },
    {
      name: "sort", label: "Sort by", options: [
        { value: "", label: "Rating" },
        { value: "release", label: "Newest first" },
        { value: "title", label: "Title" },
        { value: "duration", label: "Shortest first" },
        { value: "durationDesc", label: "Longest first" }
      ]
    }
  ];

  const mood = findMood(filters.mood);

  return (
    <section>
      <h2 className="page-title">{mood ? `${mood.emoji} ${t(mood.label)}` : t("Movies")}</h2>
      <MoodChips value={filters.mood} onChange={(value) => setFilter("mood", value)} />
      <FilterBar
        filters={filters}
        setFilter={setFilter}
        reset={reset}
        active={active}
        searchPlaceholder="Title, genre, actor"
        fields={fields}
        count={movies.length}
        loading={loading}
      />
      <StatusMessage
        loading={loading && !data}
        error={error}
        onRetry={reload}
        skeleton="cards"
        empty={!loading && !error && movies.length === 0}
        emptyText={active ? t("No movies match these filters. Try loosening them.") : t("No movies yet.")}
      />
      <ul className={loading ? "card-grid card-grid-loading" : "card-grid"}>
        {movies.map((movie) => (
          <li key={movie.movieId}>
            <EventCard card={movieCard(movie)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default CinemaListPage;
