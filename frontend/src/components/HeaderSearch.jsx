import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { t } from "../i18n";

function HeaderSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const onSearchPage = location.pathname === "/search";
  const [text, setText] = useState(onSearchPage ? params.get("q") || "" : "");

  useEffect(() => {
    if (onSearchPage) {
      setText(params.get("q") || "");
    }
  }, [onSearchPage, params]);

  function handleSubmit(event) {
    event.preventDefault();
    const query = text.trim();
    if (query.length > 0) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  }

  return (
    <form className="header-search" role="search" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor="header-search-input">{t("Search the site")}</label>
      <input
        id="header-search-input"
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={t("Movies, concerts, matches")}
        minLength={2}
      />
      <button type="submit" className="primary-button">{t("Search")}</button>
    </form>
  );
}

export default HeaderSearch;
