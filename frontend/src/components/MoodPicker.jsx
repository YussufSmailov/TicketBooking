import { Link } from "react-router-dom";
import { MOODS } from "../moods";
import { t } from "../i18n";

export function MoodTiles() {
  return (
    <section className="moods" aria-labelledby="moods-title">
      <div className="carousel-header">
        <h3 id="moods-title">{t("What are you in the mood for?")}</h3>
      </div>
      <ul className="mood-grid">
        {MOODS.map((mood) => (
          <li key={mood.id}>
            <Link className={`mood-tile mood-${mood.id}`} to={`/cinema?mood=${mood.id}`}>
              <span className="mood-emoji" aria-hidden="true">{mood.emoji}</span>
              <span className="mood-text">
                <b>{t(mood.label)}</b>
                <span>{t(mood.hint)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MoodChips({ value, onChange }) {
  return (
    <div className="mood-chips" role="group" aria-label={t("Mood")}>
      {MOODS.map((mood) => {
        const active = value === mood.id;
        return (
          <button
            key={mood.id}
            type="button"
            className={active ? "mood-chip mood-chip-active" : "mood-chip"}
            aria-pressed={active}
            onClick={() => onChange(active ? "" : mood.id)}
          >
            <span aria-hidden="true">{mood.emoji}</span> {t(mood.label)}
          </button>
        );
      })}
    </div>
  );
}
