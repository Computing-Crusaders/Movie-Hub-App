// AI-assisted - see AI-USAGE.md #8
import { useState } from "react";
import "./ReviewForm.css";

// Saved reviews live in localStorage under one key per movie id (same shape as before:
// { rating, review }), so reviews saved by earlier versions still load.
function readSaved(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return saved && saved.rating ? { rating: String(saved.rating), review: saved.review || "" } : null;
  } catch {
    return null;
  }
}

function ReviewForm({ movieId }) {
  const storageKey = `moviehub-review-${movieId}`;

  const [saved, setSaved] = useState(() => readSaved(storageKey));
  const [editing, setEditing] = useState(() => readSaved(storageKey) === null);
  const [rating, setRating] = useState(() => readSaved(storageKey)?.rating ?? "");
  const [review, setReview] = useState(() => readSaved(storageKey)?.review ?? "");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!rating) {
      setMessage("Please select a rating.");
      return;
    }

    try {
      localStorage.setItem(storageKey, JSON.stringify({ rating, review }));
      setSaved({ rating, review });
      setEditing(false);
      setMessage("Review saved.");
    } catch {
      setMessage("Unable to save your review.");
    }
  }

  function handleEdit() {
    setRating(saved?.rating ?? "");
    setReview(saved?.review ?? "");
    setMessage("");
    setEditing(true);
  }

  function handleCancel() {
    setMessage("");
    setEditing(false);
  }

  if (!editing && saved) {
    return (
      <section className="review-section" aria-labelledby="review-heading">
        <h2 id="review-heading">Your Rating and Review</h2>

        <p className="review-rating">
          <span aria-hidden="true">★ </span>
          Your rating: {saved.rating} / 5
        </p>

        {saved.review ? (
          <p className="review-text">{saved.review}</p>
        ) : (
          <p className="review-text review-text-empty">No written review.</p>
        )}

        <button type="button" onClick={handleEdit}>
          Edit review
        </button>

        {message && <p role="status">{message}</p>}
      </section>
    );
  }

  return (
    <section className="review-section" aria-labelledby="review-heading">
      <h2 id="review-heading">Your Rating and Review</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="rating">Your Rating</label>

          <select
            id="rating"
            name="rating"
            value={rating}
            onChange={(event) => {
              setRating(event.target.value);
              setMessage("");
            }}
            required
          >
            <option value="">Choose a rating</option>
            <option value="1">1 / 5</option>
            <option value="2">2 / 5</option>
            <option value="3">3 / 5</option>
            <option value="4">4 / 5</option>
            <option value="5">5 / 5</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="review">Your Review</label>

          <textarea
            id="review"
            name="review"
            rows={6}
            maxLength={500}
            placeholder="Write your thoughts about the movie..."
            value={review}
            onChange={(event) => {
              setReview(event.target.value);
              setMessage("");
            }}
          />
        </div>

        <div className="review-actions">
          <button type="submit">Save Review</button>
          {saved && (
            <button type="button" className="secondary-button" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>

        {message && <p role="status">{message}</p>}
      </form>
    </section>
  );
}

export default ReviewForm;
