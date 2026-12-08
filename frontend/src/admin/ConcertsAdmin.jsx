import { useEffect, useState } from "react";
import FieldError from "../components/FieldError";
import SeatGroupForm from "./SeatGroupForm";
import { addConcertSeats, deleteConcert, getConcerts, saveConcert } from "./adminApi";
import { todayString } from "../validation";
import { t, translateContent } from "../i18n";

const zones = ["Fan zone", "VIP", "Tribune"];

const emptyConcert = {
  artist: "",
  title: "",
  venue: "",
  city: "Almaty",
  concertDate: "",
  concertTime: "",
  durationMin: "",
  genre: "",
  posterUrl: "",
  description: ""
};

function ConcertsAdmin() {
  const [concerts, setConcerts] = useState([]);
  const [form, setForm] = useState(emptyConcert);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [seatsConcertId, setSeatsConcertId] = useState(null);
  const [error, setError] = useState("");

  function loadConcerts() {
    getConcerts().then(setConcerts).catch((e) => setError(e.message));
  }

  useEffect(loadConcerts, []);

  function changeField(name, value) {
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    try {
      await saveConcert(editingId, { ...form, durationMin: form.durationMin === "" ? null : Number(form.durationMin) });
      setForm(emptyConcert);
      setEditingId(null);
      loadConcerts();
    } catch (e) {
      setError(e.message);
      setFieldErrors(e.fieldErrors || {});
    }
  }

  function startEdit(concert) {
    setEditingId(concert.concertId);
    setForm({
      artist: concert.artist,
      title: concert.title,
      venue: concert.venue,
      city: concert.city,
      concertDate: concert.concertDate,
      concertTime: concert.concertTime.slice(0, 5),
      durationMin: concert.durationMin ? String(concert.durationMin) : "",
      genre: concert.genre || "",
      posterUrl: concert.posterUrl || "",
      description: concert.description || ""
    });
  }

  async function removeConcert(id) {
    setError("");
    try {
      await deleteConcert(id);
      loadConcerts();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="admin-section">
      {error && <p className="error">{error}</p>}

      <h3>{editingId ? t("Edit concert") : t("New concert")}</h3>
      <form className="admin-form" onSubmit={handleSubmit}>
        <label>
          {t("Artist")}
          <input value={form.artist} maxLength={100} onChange={(e) => changeField("artist", e.target.value)} required />
          <FieldError message={fieldErrors.artist} />
        </label>
        <label>
          {t("Title")}
          <input value={form.title} maxLength={150} onChange={(e) => changeField("title", e.target.value)} required />
          <FieldError message={fieldErrors.title} />
        </label>
        <label>
          {t("Venue")}
          <input value={form.venue} maxLength={100} onChange={(e) => changeField("venue", e.target.value)} required />
          <FieldError message={fieldErrors.venue} />
        </label>
        <label>
          {t("City")}
          <input value={form.city} maxLength={50} onChange={(e) => changeField("city", e.target.value)} required />
          <FieldError message={fieldErrors.city} />
        </label>
        <label>
          {t("Date")}
          <input type="date" min={todayString()} value={form.concertDate} onChange={(e) => changeField("concertDate", e.target.value)} required />
          <FieldError message={fieldErrors.concertDate} />
        </label>
        <label>
          {t("Time")}
          <input type="time" value={form.concertTime} onChange={(e) => changeField("concertTime", e.target.value)} required />
          <FieldError message={fieldErrors.concertTime} />
        </label>
        <label>
          {t("Duration, min")}
          <input type="number" min={1} max={600} value={form.durationMin} onChange={(e) => changeField("durationMin", e.target.value)} />
          <FieldError message={fieldErrors.durationMin} />
        </label>
        <label>
          {t("Genre")}
          <input value={form.genre} maxLength={50} placeholder={t("Pop, Hip-hop, Estrada...")} onChange={(e) => changeField("genre", e.target.value)} />
          <FieldError message={fieldErrors.genre} />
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
            <button className="secondary-button" type="button" onClick={() => { setEditingId(null); setForm(emptyConcert); }}>
              {t("Cancel")}
            </button>
          )}
        </div>
      </form>

      <ul className="admin-list">
        {concerts.map((concert) => (
          <li key={concert.concertId}>
            <span>{translateContent(concert.artist)} — {translateContent(concert.title)}, {translateContent(concert.city)}, {concert.concertDate}</span>
            <span className="admin-buttons">
              <button className="secondary-button" onClick={() => setSeatsConcertId(concert.concertId)}>{t("Seats")}</button>
              <button className="secondary-button" onClick={() => startEdit(concert)}>{t("Edit")}</button>
              <button className="danger-button" onClick={() => removeConcert(concert.concertId)}>{t("Delete")}</button>
            </span>
            {seatsConcertId === concert.concertId && (
              <SeatGroupForm zoneLabel="Zone" zoneOptions={zones} onSubmit={(row) => addConcertSeats(concert.concertId, row)} />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ConcertsAdmin;
