import { useState } from "react";
import { Link } from "react-router-dom";
import { getAchievements } from "../api";
import { useData } from "../useData";
import { useAuth } from "../AuthContext";
import StatusMessage from "../components/StatusMessage";
import { MEDALS, bestTitle, describe, levelFor } from "../achievements";
import { formatNumber, formatPrice } from "../format";
import { t } from "../i18n";

const filters = [
  { id: "all", label: "All" },
  { id: "unlocked", label: "Unlocked" },
  { id: "progress", label: "In progress" }
];

function progressText(item) {
  if (item.group === "bigSpender") {
    return `${formatPrice(item.progress * 1000)} / ${formatPrice(item.goal * 1000)}`;
  }
  return `${item.progress} / ${item.goal}`;
}

function MedalCard({ item }) {
  const info = describe(item);
  const percent = Math.round((item.progress / item.goal) * 100);
  const medal = MEDALS[Math.min(item.tier, MEDALS.length) - 1];
  return (
    <li className={`medal-card medal-${medal}${item.unlocked ? " medal-unlocked" : ""}`}>
      <div className="medal" aria-hidden="true">
        <span className="medal-icon">{info.icon}</span>
        {!item.unlocked && <span className="medal-lock">🔒</span>}
      </div>
      <div className="medal-body">
        <h3>{t(info.name)}</h3>
        <p>{t(info.text)}</p>
        <div
          className="medal-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={item.goal}
          aria-valuenow={item.progress}
          aria-label={t(info.name)}
        >
          <span style={{ width: `${percent}%` }}></span>
        </div>
        <div className="medal-foot">
          <span>{item.unlocked ? t("Unlocked") : progressText(item)}</span>
          <span className="medal-points">+{item.points}</span>
        </div>
      </div>
    </li>
  );
}

function AchievementsPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useData(getAchievements, []);
  const [filter, setFilter] = useState("all");

  if (loading || error) {
    return <StatusMessage loading={loading} error={error} onRetry={reload} skeleton="page" />;
  }

  const items = data.achievements;
  const level = levelFor(data.points);
  const title = bestTitle(items);
  const span = level.next ? level.next.points - level.current : 1;
  const levelPercent = level.next ? Math.round(((data.points - level.current) / span) * 100) : 100;
  const unlockedTitles = items.filter((item) => item.unlocked).map((item) => describe(item).name);
  const shown = items.filter((item) => {
    if (filter === "unlocked") return item.unlocked;
    if (filter === "progress") return !item.unlocked;
    return true;
  });
  const sorted = [...shown].sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    if (!a.unlocked) return b.progress / b.goal - a.progress / a.goal;
    return b.points - a.points;
  });

  return (
    <section className="achievements-page">
      <div className="level-card">
        <div className="level-badge" style={{ "--level-progress": `${levelPercent * 3.6}deg` }} aria-hidden="true">
          <span>{level.number}</span>
        </div>
        <div className="level-info">
          <p className="level-name">{user.fullName}</p>
          <h2 className="level-title">{title ? t(title) : t("No title yet")}</h2>
          <p className="level-line">
            {t("Level {n}: {name}", { n: level.number, name: t(level.name) })}
          </p>
          <div className="level-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={levelPercent} aria-label={t("Progress to the next level")}>
            <span style={{ width: `${levelPercent}%` }}></span>
          </div>
          <p className="muted small">
            {level.next
              ? t("{points} points. {left} more to reach {next}.", { points: formatNumber(data.points), left: level.next.points - data.points, next: t(level.next.name) })
              : t("{points} points. You reached the top level.", { points: formatNumber(data.points) })}
          </p>
        </div>
        <div className="level-count">
          <b>{data.unlockedCount}</b>
          <span>{t("of {total} medals", { total: data.totalCount })}</span>
        </div>
      </div>

      {unlockedTitles.length > 0 && (
        <div className="title-shelf">
          <h3>{t("Your titles")}</h3>
          <ul>
            {unlockedTitles.map((name) => (
              <li key={name} className={name === title ? "title-chip title-chip-main" : "title-chip"}>{t(name)}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="achievements-toolbar">
        <div className="tabs" role="tablist" aria-label={t("Show medals")}>
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              className={filter === item.id ? "tab tab-active" : "tab"}
              onClick={() => setFilter(item.id)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>
        <p className="muted small">{t("Medals count paid tickets, reviews and favourites.")} <Link to="/history">{t("See your journey")}</Link></p>
      </div>

      <ul className="medal-grid">
        {sorted.map((item) => (
          <MedalCard key={item.id} item={item} />
        ))}
      </ul>
    </section>
  );
}

export default AchievementsPage;
