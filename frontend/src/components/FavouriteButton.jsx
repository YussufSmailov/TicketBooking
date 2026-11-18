import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useFavourites } from "../FavouritesContext";
import { t } from "../i18n";

function FavouriteButton({ type, id, title, withText = false, className = "" }) {
  const { user } = useAuth();
  const { isFavourite, toggleFavourite } = useFavourites();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const active = user ? isFavourite(type, id) : false;
  const label = active ? t("Remove \"{title}\" from favourites", { title }) : t("Add \"{title}\" to favourites", { title });

  async function handleClick(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setBusy(true);
    try {
      await toggleFavourite(type, id);
    } catch (e) {
      window.alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className={`favourite-button${active ? " favourite-active" : ""}${withText ? " favourite-with-text" : ""} ${className}`.trim()}
      aria-pressed={active}
      aria-label={withText ? undefined : label}
      title={label}
      disabled={busy}
      onClick={handleClick}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.5-9.2C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.4 3.7 4.1 6.8-2 4.6-9.5 9.2-9.5 9.2z" />
      </svg>
      {withText && <span>{active ? t("In favourites") : t("Add to favourites")}</span>}
    </button>
  );
}

export default FavouriteButton;
