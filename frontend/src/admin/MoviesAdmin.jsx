import { useEffect, useState } from "react";
import FieldError from "../components/FieldError";
import SeatGroupForm from "./SeatGroupForm";
import { addSessionSeats, createSession, deleteMovie, deleteSession, getMovies, getSessions, saveMovie } from "./adminApi";
import { todayString } from "../validation";
import { t, translateTitle } from "../i18n";

const ageRatings = ["0+", "6+", "12+", "14+", "16+", "18+", "21+"];

const emptyMovie = {
  title: "",
  durationMin: "",
  ageRating: "12+",
  genre: "",
  releaseDate: "",
  premiere: false,
  posterUrl: "",
  description: ""
};
const emptySession = { movieId: "", sessionDate: "", sessionTime: "", hallNumber: "1" };

function MoviesAdmin() {
  const [movies, setMovies] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [movieForm, setMovieForm] = useState(emptyMovie);
  const [editingId, setEditingId] = useState(null);
  const [movieErrors, setMovieErrors] = useState({});
  const [sessionForm, setSessionForm] = useState(emptySession);
  const [sessionErrors, setSessionErrors] = useState({});
  const [seatsSessionId, setSeatsSessionId] = useState(null);
  const [error, setError] = useState("");

  function loadAll() {
    getMovies().then(setMovies).catch((e) => setError(e.message));
    getSessions().then(setSessions).catch((e) => setError(e.message));
  }

  useEffect(loadAll, []);

  async function submitMovie(event) {
    event.preventDefault();
    setError("");
    setMovieErrors({});
    try {
      await saveMovie(editingId, {
        ...movieForm,
        durationMin: Number(movieForm.durationMin),
        releaseDate: movieForm.releaseDate || null
      });
      setMovieForm(emptyMovie);
      setEditingId(null);
      loadAll();
    } catch (e) {
      setError(e.message);
      setMovieErrors(e.fieldErrors || {});
    }
  }

  function startEdit(movie) {
    setEditingId(movie.movieId);
    const details = movie.details || {};
    setMovieForm({
      title: movie.title,
      durationMin: String(movie.durationMin),
      ageRating: movie.ageRating,
      genre: details.genre || "",
      releaseDate: details.releaseDate || "",
      premiere: Boolean(details.premiere),
      posterUrl: details.posterUrl || "",
      description: details.description || ""
    });
  }

  function changeMovieField(name, value) {
    setMovieForm({ ...movieForm, [name]: value });
  }

  async function removeMovie(id) {
    setError("");
    try {
      await deleteMovie(id);
      loadAll();
    } catch (e) {
      setError(e.message);
    }
  }

  async function submitSession(event) {
    event.preventDefault();
    setError("");
    setSessionErrors({});
    try {
      await createSession({
        ...sessionForm,
        movieId: Number(sessionForm.movieId),
        hallNumber: Number(sessionForm.hallNumber)
      });
      setSessionForm(emptySession);
      loadAll();
    } catch (e) {
      setError(e.message);
      setSessionErrors(e.fieldErrors || {});
    }
  }

  async function removeSession(id) {
    setError("");
    try {
      await deleteSession(id);
      loadAll();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="admin-section">
      {error && <p className="error">{error}</p>}

      <h3>{editingId ? t("Edit movie") : t("New movie")}</h3>
      <form className="admin-form" onSubmit={submitMovie}>
        <label>
          {t("Title")}
          <input value={movieForm.title} maxLength={150} onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })} required />
          <FieldError message={movieErrors.title} />
        </label>
        <label>
          {t("Duration, min")}
          <input type="number" min="1" max="600" value={movieForm.durationMin} onChange={(e) => setMovieForm({ ...movieForm, durationMin: e.target.value })} required />
          <FieldError message={movieErrors.durationMin} />
        </label>
        <label>
          {t("Age rating")}
          <select value={movieForm.ageRating} onChange={(e) => setMovieForm({ ...movieForm, ageRating: e.target.value })} required>
            {ageRatings.map((rating) => <option key={rating} value={rating}>{rating}</option>)}
          </select>
          <FieldError message={movieErrors.ageRating} />
        </label>
        <label>
          {t("Genre")}
          <input value={movieForm.genre} maxLength={50} onChange={(e) => changeMovieField("genre", e.target.value)} />
          <FieldError message={movieErrors.genre} />
        </label>
        <label>
          {t("Release date")}
          <input type="date" value={movieForm.releaseDate} onChange={(e) => changeMovieField("releaseDate", e.target.value)} />
          <FieldError message={movieErrors.releaseDate} />
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={movieForm.premiere} onChange={(e) => changeMovieField("premiere", e.target.checked)} />
          {t("Premiere")}
        </label>
        <label>
          {t("Poster link")}
          <input type="text" value={movieForm.posterUrl} maxLength={300} pattern="(https?://|/)\S+" title={t("http://, https:// or a path like /images/...")} placeholder={t("/images/movies/poster.jpg or https://...")} onChange={(e) => changeMovieField("posterUrl", e.target.value)} />
          <FieldError message={movieErrors.posterUrl} />
        </label>
        <label className="admin-wide">
          {t("Description")}
          <textarea rows={3} value={movieForm.description} maxLength={2000} onChange={(e) => changeMovieField("description", e.target.value)} />
          <FieldError message={movieErrors.description} />
        </label>
        <div className="admin-buttons">
          <button className="primary-button" type="submit">{editingId ? t("Save") : t("Add")}</button>
          {editingId && (
            <button className="secondary-button" type="button" onClick={() => { setEditingId(null); setMovieForm(emptyMovie); }}>
              {t("Cancel")}
            </button>
          )}
        </div>
      </form>

      <ul className="admin-list">
        {movies.map((movie) => (
          <li key={movie.movieId}>
            <span>{translateTitle(movie.title)}, {movie.durationMin} {t("min")}, {movie.ageRating}</span>
            <span className="admin-buttons">
              <button className="secondary-button" onClick={() => startEdit(movie)}>{t("Edit")}</button>
              <button className="danger-button" onClick={() => removeMovie(movie.movieId)}>{t("Delete")}</button>
            </span>
          </li>
        ))}
      </ul>

      <h3>{t("New session")}</h3>
      <form className="admin-form" onSubmit={submitSession}>
        <label>
          {t("Movie")}
          <select value={sessionForm.movieId} onChange={(e) => setSessionForm({ ...sessionForm, movieId: e.target.value })} required>
            <option value="">{t("Choose a movie")}</option>
            {movies.map((movie) => <option key={movie.movieId} value={movie.movieId}>{translateTitle(movie.title)}</option>)}
          </select>
          <FieldError message={sessionErrors.movieId} />
        </label>
        <label>
          {t("Date")}
          <input type="date" min={todayString()} value={sessionForm.sessionDate} onChange={(e) => setSessionForm({ ...sessionForm, sessionDate: e.target.value })} required />
          <FieldError message={sessionErrors.sessionDate} />
        </label>
        <label>
          {t("Time")}
          <input type="time" value={sessionForm.sessionTime} onChange={(e) => setSessionForm({ ...sessionForm, sessionTime: e.target.value })} required />
          <FieldError message={sessionErrors.sessionTime} />
        </label>
        <label>
          {t("Hall")}
          <input type="number" min="1" max="20" value={sessionForm.hallNumber} onChange={(e) => setSessionForm({ ...sessionForm, hallNumber: e.target.value })} required />
          <FieldError message={sessionErrors.hallNumber} />
        </label>
        <button className="primary-button" type="submit">{t("Add session")}</button>
      </form>

      <ul className="admin-list">
        {sessions.map((session) => (
          <li key={session.sessionId}>
            <span>{translateTitle(session.movie.title)}: {session.sessionDate} {session.sessionTime.slice(0, 5)}, {t("hall {n}", { n: session.hallNumber })}</span>
            <span className="admin-buttons">
              <button className="secondary-button" onClick={() => setSeatsSessionId(session.sessionId)}>{t("Seats")}</button>
              <button className="danger-button" onClick={() => removeSession(session.sessionId)}>{t("Delete")}</button>
            </span>
            {seatsSessionId === session.sessionId && (
              <SeatGroupForm onSubmit={(row) => addSessionSeats(session.sessionId, row)} />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MoviesAdmin;
