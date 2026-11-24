import { Link } from "react-router-dom";
import { t } from "../i18n";

function NotFoundPage() {
  return (
    <section className="empty-page">
      <h2 className="page-title">404</h2>
      <p>{t("This page does not exist.")}</p>
      <Link className="primary-button" to="/">{t("Go to home page")}</Link>
    </section>
  );
}

export default NotFoundPage;
