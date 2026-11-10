import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { deleteReview, getReviews, saveReview } from "../api";
import { useData } from "../useData";
import { formatRating, plural } from "../format";
import { Stars, StarInput } from "./Stars";
import StatusMessage from "./StatusMessage";
import { getLang, t } from "../i18n";

const ratingWords = ["", "Bad", "Poor", "Okay", "Good", "Excellent"];

function formatReviewDate(dateTime) {
  const date = new Date(dateTime);
  return date.toLocaleDateString(getLang() === "kk" ? "kk-KZ" : getLang() === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function ReviewForm({ eventType, eventId, mine, onSaved }) {
  const [rating, setRating] = useState(mine ? mine.rating : 0);
  const [comment, setComment] = useState(mine && mine.comment ? mine.comment : "");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setRating(mine ? mine.rating : 0);
    setComment(mine && mine.comment ? mine.comment : "");
  }, [mine]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (rating === 0) {
      setError(t("Choose a rating from 1 to 5 stars"));
      return;
    }
    setError("");
    setSending(true);
    try {
      await saveReview(eventType, eventId, { rating: rating, comment: comment });
      onSaved(mine ? t("Review updated.") : t("Thank you! Your review has been published."));
    } catch (e) {
      setError(e.fieldErrors && e.fieldErrors.comment ? e.fieldErrors.comment : e.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h4>{mine ? t("Your review") : t("Rate this event")}</h4>
      <div className="review-form-rating">
        <StarInput value={rating} onChange={setRating} disabled={sending} />
        <span className="muted" aria-live="polite">{t(ratingWords[rating])}</span>
      </div>
      <label>
        {t("Comment")} <span className="muted small">{t("(optional)")}</span>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder={t("What did you like, and what not?")}
        />
        <span className="muted small">{comment.length} / 1000</span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div>
        <button className="primary-button" type="submit" disabled={sending}>
          {sending ? t("Saving...") : mine ? t("Update review") : t("Publish")}
        </button>
      </div>
    </form>
  );
}

function Reviews({ eventType, eventId, onSummary }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const { data, loading, error, reload } = useData(() => getReviews(eventType, eventId), [eventType, eventId, user ? user.email : ""]);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (data && onSummary) {
      onSummary(data);
    }
  }, [data]);

  function handleSaved(text) {
    setMessage(text);
    setActionError("");
    reload();
  }

  async function handleDelete(review) {
    const question = review.mine ? t("Delete your review?") : t("Delete the review by {name}?", { name: review.userName });
    if (!window.confirm(question)) {
      return;
    }
    try {
      await deleteReview(review.reviewId);
      setMessage(t("Review deleted."));
      setActionError("");
      reload();
    } catch (e) {
      setActionError(e.message);
    }
  }

  const summary = data;
  const mine = summary ? summary.reviews.find((review) => review.mine) : null;
  const maxBar = summary ? Math.max(1, ...summary.distribution) : 1;

  return (
    <section className="reviews" id="reviews" aria-labelledby="reviews-title">
      <h3 id="reviews-title" className="section-title">{t("Reviews and rating")}</h3>
      {loading && !summary && <StatusMessage loading={true} />}
      {error && <StatusMessage error={error} onRetry={reload} />}
      {summary && (
        <>
          <div className="reviews-summary">
            <div className="rating-big">
              {summary.count > 0 ? (
                <>
                  <b>{formatRating(summary.average)}</b>
                  <Stars value={summary.average} size="large" />
                  <span className="muted">{summary.count} {plural(summary.count, ["rating", "ratings"])}</span>
                </>
              ) : (
                <span className="muted">{t("No ratings yet.")}</span>
              )}
            </div>
            {summary.count > 0 && (
              <ul className="rating-bars" aria-label={t("Rating distribution")}>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = summary.distribution[star - 1];
                  return (
                    <li key={star}>
                      <span>{star} ★</span>
                      <span className="rating-bar"><span style={{ width: `${(count / maxBar) * 100}%` }}></span></span>
                      <span className="muted small">{count}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {message && <p className="success" role="status">{message}</p>}
          {actionError && <p className="error-box" role="alert">{actionError}</p>}

          {user && summary.canReview && (
            <ReviewForm eventType={eventType} eventId={eventId} mine={mine} onSaved={handleSaved} />
          )}
          {user && !summary.canReview && (
            <p className="review-login muted">
              {t("Only people who bought a ticket to this event can rate and review it.")}
            </p>
          )}
          {!user && (
            <p className="review-login muted">
              <Link className="link-button" to={`/login?next=${encodeURIComponent(location.pathname)}`}>{t("Log in")}</Link> {t("to rate this event. Only ticket buyers can leave a review.")}
            </p>
          )}

          <ul className="review-list">
            {summary.reviews.map((review) => (
              <li key={review.reviewId} className={review.mine ? "review review-mine" : "review"}>
                <div className="review-head">
                  <b>{review.userName}{review.mine ? ` ${t("(you)")}` : ""}</b>
                  <span className="review-stars" aria-label={t("Rated {n} out of 5", { n: review.rating })}><Stars value={review.rating} /></span>
                  <span className="muted small">{formatReviewDate(review.updatedAt)}</span>
                </div>
                {review.comment && <p>{review.comment}</p>}
                {(review.mine || isAdmin) && (
                  <button type="button" className="link-button danger-link" onClick={() => handleDelete(review)}>{t("Delete")}</button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default Reviews;
