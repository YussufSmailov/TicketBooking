import { useState } from "react";
import MoviesAdmin from "./MoviesAdmin";
import ConcertsAdmin from "./ConcertsAdmin";
import MatchesAdmin from "./MatchesAdmin";
import { t } from "../i18n";

const adminTabs = [
  { id: "movies", name: "Movies" },
  { id: "concerts", name: "Concerts" },
  { id: "matches", name: "Matches" }
];

function AdminPage() {
  const [tab, setTab] = useState("movies");

  return (
    <section className="admin-page">
      <h2>{t("Admin panel")}</h2>
      <nav className="tabs">
        {adminTabs.map((item) => (
          <button
            key={item.id}
            className={item.id === tab ? "tab tab-active" : "tab"}
            onClick={() => setTab(item.id)}
          >
            {t(item.name)}
          </button>
        ))}
      </nav>
      {tab === "movies" && <MoviesAdmin />}
      {tab === "concerts" && <ConcertsAdmin />}
      {tab === "matches" && <MatchesAdmin />}
    </section>
  );
}

export default AdminPage;
