import { useState } from "react";
import MoviesAdmin from "./MoviesAdmin";
import ConcertsAdmin from "./ConcertsAdmin";
import MatchesAdmin from "./MatchesAdmin";
import TicketCheckAdmin from "./TicketCheckAdmin";
import ReportsAdmin from "./ReportsAdmin";
import { t } from "../i18n";

const adminTabs = [
  { id: "movies", name: "Movies" },
  { id: "concerts", name: "Concerts" },
  { id: "matches", name: "Matches" },
  { id: "tickets", name: "Ticket check" },
  { id: "reports", name: "Reports" }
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
      {tab === "tickets" && <TicketCheckAdmin />}
      {tab === "reports" && <ReportsAdmin />}
    </section>
  );
}

export default AdminPage;
