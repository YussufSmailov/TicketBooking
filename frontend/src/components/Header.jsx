import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useFavourites } from "../FavouritesContext";
import { useLanguage } from "../LanguageContext";
import { LANGUAGES, t } from "../i18n";
import ThemeToggle from "./ThemeToggle";
import HeaderSearch from "./HeaderSearch";

const sections = [
  { to: "/cinema", label: "Movies", prefixes: ["/cinema", "/movies", "/sessions"] },
  { to: "/concerts", label: "Concerts", prefixes: ["/concerts"] },
  { to: "/sport", label: "Sport", prefixes: ["/sport", "/matches"] }
];

function initials(name) {
  return (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function LanguageSwitcher() {
  const { lang, changeLang } = useLanguage();
  return (
    <label className="lang-switch">
      <span className="visually-hidden">{t("Language")}</span>
      <select value={lang} onChange={(event) => changeLang(event.target.value)}>
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>{item.short} · {item.name}</option>
        ))}
      </select>
      <span className="lang-switch-face" aria-hidden="true">{LANGUAGES.find((item) => item.code === lang).short}</span>
    </label>
  );
}

function UserMenu({ user, isAdmin, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const { count } = useFavourites();
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    function handleClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false);
    }
    function handleKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const firstName = (user.fullName || "").split(" ")[0];

  return (
    <div className="user-menu" ref={menuRef}>
      <button
        type="button"
        className="user-menu-button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="avatar" aria-hidden="true">{initials(user.fullName)}</span>
        <span className="user-menu-name">{firstName}</span>
        <span className="user-menu-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="user-menu-panel">
          <p className="user-menu-head">
            <b>{user.fullName}</b>
            <span>{user.email}</span>
          </p>
          <Link to="/account">{t("My tickets")}</Link>
          <Link to="/history">{t("My journey")}</Link>
          <Link to="/achievements">{t("Achievements")}</Link>
          <Link to="/favourites">
            {t("Favourites")}
            {count > 0 && <span className="header-count">{count}</span>}
          </Link>
          <Link to="/account?tab=cards">{t("My cards")}</Link>
          <Link to="/account?tab=profile">{t("Profile")}</Link>
          {isAdmin && <Link to="/admin">{t("Admin")}</Link>}
          <button type="button" onClick={onLogout}>{t("Log out")}</button>
        </div>
      )}
    </div>
  );
}

function Header() {
  const { user, isAdmin, logOut } = useAuth();
  const { count } = useFavourites();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleLogout() {
    logOut();
    navigate("/");
  }

  return (
    <header className="header">
      <Link to="/" className="logo" aria-label={t("Tickets, home page")}>
        <svg className="logo-mark" viewBox="0 0 28 20" aria-hidden="true">
          <path d="M3 0h22a3 3 0 0 1 3 3v4a3 3 0 0 0 0 6v4a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3v-4a3 3 0 0 0 0-6V3a3 3 0 0 1 3-3z" />
        </svg>
        Tickets
      </Link>
      <nav className="main-nav" aria-label={t("Sections")}>
        {sections.map((section) => {
          const active = section.prefixes.some((prefix) => pathname.startsWith(prefix));
          return (
            <Link
              key={section.to}
              to={section.to}
              className={active ? "main-nav-link main-nav-active" : "main-nav-link"}
              aria-current={pathname === section.to ? "page" : undefined}
            >
              {t(section.label)}
            </Link>
          );
        })}
      </nav>
      <HeaderSearch />
      <nav className="header-nav" aria-label={t("Account")}>
        {user ? (
          <>
            <Link className="header-link header-icon-link" to="/favourites" aria-label={t("Favourites")} title={t("Favourites")}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M12 20.5s-7.5-4.6-9.5-9.2C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.4 3.7 4.1 6.8-2 4.6-9.5 9.2-9.5 9.2z" />
              </svg>
              {count > 0 && <span className="header-count header-count-dot">{count}</span>}
            </Link>
            <UserMenu user={user} isAdmin={isAdmin} onLogout={handleLogout} />
          </>
        ) : (
          <>
            <Link className="header-link" to="/login">{t("Log in")}</Link>
            <Link className="primary-button" to="/register">{t("Sign up")}</Link>
          </>
        )}
      </nav>
      <LanguageSwitcher />
      <ThemeToggle />
    </header>
  );
}

export default Header;
