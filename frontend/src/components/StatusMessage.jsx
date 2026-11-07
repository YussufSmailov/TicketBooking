import { SkeletonCards, SkeletonLines, SkeletonPage } from "./Skeleton";
import { t } from "../i18n";

function StatusMessage({ loading, error, empty, emptyText, onRetry, skeleton }) {
  if (loading) {
    return (
      <div role="status" aria-label={t("Loading")}>
        {skeleton === "cards" && <SkeletonCards count={8} />}
        {skeleton === "page" && <SkeletonPage />}
        {skeleton !== "cards" && skeleton !== "page" && <SkeletonLines count={3} />}
      </div>
    );
  }
  if (error) {
    return (
      <div className="state-box" role="alert">
        <span className="state-icon" aria-hidden="true">⚠</span>
        <p className="error">{t(error)}</p>
        {onRetry && <button className="secondary-button" onClick={onRetry}>{t("Try again")}</button>}
      </div>
    );
  }
  if (empty) {
    return (
      <div className="state-box">
        <span className="state-icon" aria-hidden="true">🎫</span>
        <p className="muted">{t(emptyText)}</p>
      </div>
    );
  }
  return null;
}

export default StatusMessage;
