import { getMatches, getTeams } from "../api";
import { useData } from "../useData";
import { useFilters } from "../useFilters";
import { todayString } from "../validation";
import StatusMessage from "../components/StatusMessage";
import EventCard from "../components/EventCard";
import FilterBar, { ratingOptions } from "../components/FilterBar";
import { t, translateSubtitle, translateContent } from "../i18n";

function matchCard(match) {
  return {
    type: "match",
    id: match.matchId,
    title: `${match.homeTeam.name} — ${match.awayTeam.name}`,
    subtitle: `${match.roundName ? `${translateSubtitle(match.roundName)} · ` : ""}${translateContent(match.homeTeam.stadium)}`,
    posterUrl: match.posterUrl,
    homeLogoUrl: match.homeTeam.logoUrl,
    awayLogoUrl: match.awayTeam.logoUrl,
    date: match.matchDate,
    time: match.matchTime,
    minPrice: null,
    rating: match.rating,
    reviewCount: match.reviewCount
  };
}

function SportListPage() {
  const { filters, setFilter, reset, active, key } = useFilters(["q", "team", "rating", "from", "to", "sort"]);
  const teams = useData(getTeams, []);
  const { data, loading, error, reload } = useData(() => getMatches({
    q: filters.q,
    teamId: filters.team,
    minRating: filters.rating,
    dateFrom: filters.from,
    dateTo: filters.to,
    sort: filters.sort
  }), [key]);
  const matches = data || [];

  const teamOptions = [...(teams.data || [])].sort((a, b) => a.name.localeCompare(b.name));
  const fields = [
    {
      name: "team", label: "Team", options: [
        { value: "", label: "All teams" },
        ...teamOptions.map((team) => ({ value: String(team.teamId), label: `${translateContent(team.name)} (${translateContent(team.city)})` }))
      ]
    },
    { name: "rating", label: "Rating", options: ratingOptions },
    { name: "from", label: "From", type: "date", min: todayString() },
    { name: "to", label: "To", type: "date", min: filters.from || todayString() },
    {
      name: "sort", label: "Sort by", options: [
        { value: "", label: "Date" },
        { value: "rating", label: "Rating" }
      ]
    }
  ];

  return (
    <section>
      <h2 className="page-title">{t("KPL matches")}</h2>
      <FilterBar
        filters={filters}
        setFilter={setFilter}
        reset={reset}
        active={active}
        searchPlaceholder="Team, city, stadium"
        fields={fields}
        count={matches.length}
        loading={loading}
      />
      <StatusMessage
        loading={loading && !data}
        error={error}
        onRetry={reload}
        skeleton="cards"
        empty={!loading && !error && matches.length === 0}
        emptyText={active ? t("No matches match these filters.") : t("No matches yet.")}
      />
      <ul className={loading ? "card-grid card-grid-loading" : "card-grid"}>
        {matches.map((match) => (
          <li key={match.matchId}>
            <EventCard card={matchCard(match)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SportListPage;
