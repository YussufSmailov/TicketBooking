import { Link } from "react-router-dom";
import { t } from "../i18n";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-column">
        <b>Tickets</b>
        <span>{t("Student project: movies, concerts and KPL matches.")}</span>
        <span>{t("Payments are not real, no money is charged.")}</span>
      </div>
      <nav className="footer-column" aria-label={t("Site sections")}>
        <b>{t("What's on")}</b>
        <Link to="/cinema">{t("Movies")}</Link>
        <Link to="/concerts">{t("Concerts")}</Link>
        <Link to="/sport">{t("KPL matches")}</Link>
      </nav>
      <nav className="footer-column" aria-label={t("Account")}>
        <b>{t("Account")}</b>
        <Link to="/account">{t("My tickets")}</Link>
        <Link to="/history">{t("My journey")}</Link>
        <Link to="/achievements">{t("Achievements")}</Link>
        <Link to="/account?tab=cards">{t("My cards")}</Link>
      </nav>
      <div className="footer-column">
        <b>{t("Contacts")}</b>
        <span>{t("Almaty, Kazakhstan")}</span>
        <span>support@ticketbooking.kz</span>
      </div>
    </footer>
  );
}

export default Footer;
