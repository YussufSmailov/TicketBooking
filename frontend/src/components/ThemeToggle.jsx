import { useState } from "react";
import { applyTheme, getCurrentTheme } from "../theme";
import { t } from "../i18n";

function ThemeToggle() {
  const [theme, setTheme] = useState(getCurrentTheme());

  function toggle() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    setTheme(nextTheme);
  }

  const label = theme === "dark" ? t("Switch to light theme") : t("Switch to dark theme");

  return (
    <button type="button" className="icon-button theme-button" onClick={toggle} aria-label={label} title={label}>
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}

export default ThemeToggle;
