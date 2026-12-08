import { useDebouncedText } from "../useFilters";
import { plural } from "../format";
import { t, translateContent } from "../i18n";

function FilterBar({ filters, setFilter, reset, active, searchPlaceholder, fields, count, loading }) {
  const [text, setText] = useDebouncedText(filters.q, (value) => setFilter("q", value));

  return (
    <div className="filter-panel">
      <form className="filter-bar" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="filter-field filter-search">
          <span>{t("Search")}</span>
          <input
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t(searchPlaceholder)}
          />
        </label>
        {fields.map((field) => (
          <label key={field.name} className="filter-field">
            <span>{t(field.label)}</span>
            {field.type === "date" ? (
              <input
                type="date"
                value={filters[field.name]}
                min={field.min}
                onChange={(event) => setFilter(field.name, event.target.value)}
              />
            ) : (
              <select value={filters[field.name]} onChange={(event) => setFilter(field.name, event.target.value)}>
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>{translateContent(option.label)}</option>
                ))}
              </select>
            )}
          </label>
        ))}
      </form>
      <div className="filter-summary">
        <span className="muted small" aria-live="polite">
          {loading ? t("Searching...") : t("Found: {count} {word}", { count, word: plural(count, ["event", "events"]) })}
        </span>
        {active && (
          <button type="button" className="link-button" onClick={reset}>{t("Reset filters")}</button>
        )}
      </div>
    </div>
  );
}

export const ratingOptions = [
  { value: "", label: "Any" },
  { value: "3", label: "★ 3 and up" },
  { value: "4", label: "★ 4 and up" },
  { value: "4.5", label: "★ 4.5 and up" }
];

export default FilterBar;
