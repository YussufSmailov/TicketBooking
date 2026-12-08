import { useEffect, useState } from "react";
import FieldError from "../components/FieldError";
import SeatGroupForm from "./SeatGroupForm";
import { addMatchSeats, deleteMatch, getMatches, getTeams, saveMatch } from "./adminApi";
import { todayString } from "../validation";
import { t, translateContent } from "../i18n";

const sectors = ["West", "East", "North", "South", "VIP"];

const emptyMatch = {
  homeTeamId: "",
  awayTeamId: "",
  tournament: "Kazakhstan Premier League",
  roundName: "",
  matchDate: "",
  matchTime: "",
  posterUrl: "",
  description: ""
};

function MatchesAdmin() {
  const [teams, setTeams] = useState([]);
  const [matches, setMatches] = useState([]);
  const [form, setForm] = useState(emptyMatch);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [seatsMatchId, setSeatsMatchId] = useState(null);
  const [error, setError] = useState("");

  function loadMatches() {
    getMatches().then(setMatches).catch((e) => setError(e.message));
  }

  useEffect(() => {
    getTeams().then(setTeams).catch((e) => setError(e.message));
    loadMatches();
  }, []);

  function changeField(name, value) {
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    if (form.homeTeamId === form.awayTeamId) {
      setFieldErrors({ awayTeamId: "A team cannot play against itself" });
      return;
    }
    try {
      await saveMatch(editingId, {
        ...form,
        homeTeamId: Number(form.homeTeamId),
        awayTeamId: Number(form.awayTeamId)
      });
      setForm(emptyMatch);
      setEditingId(null);
      loadMatches();
    } catch (e) {
      setError(e.message);
      setFieldErrors(e.fieldErrors || {});
    }
  }

  function startEdit(match) {
    setEditingId(match.matchId);
    setForm({
      homeTeamId: String(match.homeTeam.teamId),
      awayTeamId: String(match.awayTeam.teamId),
      tournament: match.tournament,
      roundName: match.roundName || "",
      matchDate: match.matchDate,
      matchTime: match.matchTime.slice(0, 5),
      posterUrl: match.posterUrl || "",
      description: match.description || ""
    });
  }

  async function removeMatch(id) {
    setError("");
    try {
      await deleteMatch(id);
      loadMatches();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="admin-section">
      {error && <p className="error">{error}</p>}

      <h3>{editingId ? t("Edit match") : t("New match")}</h3>
      <form className="admin-form" onSubmit={handleSubmit}>
        <label>
          {t("Home team")}
          <select value={form.homeTeamId} onChange={(e) => changeField("homeTeamId", e.target.value)} required>
            <option value="">{t("Choose a team")}</option>
            {teams.map((team) => <option key={team.teamId} value={team.teamId}>{translateContent(team.name)}</option>)}
          </select>
          <FieldError message={fieldErrors.homeTeamId} />
        </label>
        <label>
          {t("Away team")}
          <select value={form.awayTeamId} onChange={(e) => changeField("awayTeamId", e.target.value)} required>
            <option value="">{t("Choose a team")}</option>
            {teams.map((team) => <option key={team.teamId} value={team.teamId}>{translateContent(team.name)}</option>)}
          </select>
          <FieldError message={fieldErrors.awayTeamId} />
        </label>
        <label>
          {t("Tournament")}
          <input value={form.tournament} maxLength={100} onChange={(e) => changeField("tournament", e.target.value)} required />
          <FieldError message={fieldErrors.tournament} />
        </label>
        <label>
          {t("Round")}
          <input value={form.roundName} maxLength={30} onChange={(e) => changeField("roundName", e.target.value)} />
          <FieldError message={fieldErrors.roundName} />
        </label>
        <label>
          {t("Date")}
          <input type="date" min={todayString()} value={form.matchDate} onChange={(e) => changeField("matchDate", e.target.value)} required />
          <FieldError message={fieldErrors.matchDate} />
        </label>
        <label>
          {t("Time")}
          <input type="time" value={form.matchTime} onChange={(e) => changeField("matchTime", e.target.value)} required />
          <FieldError message={fieldErrors.matchTime} />
        </label>
        <label>
          {t("Poster link")}
          <input type="text" value={form.posterUrl} maxLength={300} pattern="(https?://|/)\S+" title={t("http://, https:// or a path like /images/...")} placeholder={t("/images/movies/poster.jpg or https://...")} onChange={(e) => changeField("posterUrl", e.target.value)} />
          <FieldError message={fieldErrors.posterUrl} />
        </label>
        <label className="admin-wide">
          {t("Description")}
          <textarea rows={3} value={form.description} maxLength={2000} onChange={(e) => changeField("description", e.target.value)} />
          <FieldError message={fieldErrors.description} />
        </label>
        <div className="admin-buttons">
          <button className="primary-button" type="submit">{editingId ? t("Save") : t("Add")}</button>
          {editingId && (
            <button className="secondary-button" type="button" onClick={() => { setEditingId(null); setForm(emptyMatch); }}>
              {t("Cancel")}
            </button>
          )}
        </div>
      </form>

      <ul className="admin-list">
        {matches.map((match) => (
          <li key={match.matchId}>
            <span>{translateContent(match.homeTeam.name)} — {translateContent(match.awayTeam.name)}, {match.matchDate} {match.matchTime.slice(0, 5)}</span>
            <span className="admin-buttons">
              <button className="secondary-button" onClick={() => setSeatsMatchId(match.matchId)}>{t("Seats")}</button>
              <button className="secondary-button" onClick={() => startEdit(match)}>{t("Edit")}</button>
              <button className="danger-button" onClick={() => removeMatch(match.matchId)}>{t("Delete")}</button>
            </span>
            {seatsMatchId === match.matchId && (
              <SeatGroupForm zoneLabel="Sector" zoneOptions={sectors} onSubmit={(row) => addMatchSeats(match.matchId, row)} />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MatchesAdmin;
