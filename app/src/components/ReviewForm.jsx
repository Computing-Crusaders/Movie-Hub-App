import { useState } from "react";

function ReviewForm({ movieId }) {
  const storageKey = `moviehub-review-${movieId}`;

  const [rating, setRating] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return saved?.rating || "";
    } catch {
      return "";
    }
  });

  const [review, setReview] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return saved?.review || "";
    } catch {
      return "";
    }
  });

  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!rating) {
      setMessage("Please select a rating.");
      return;
    }

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ rating, review })
      );

      setMessage("Review saved.");
    } catch {
      setMessage("Unable to save your review.");
    }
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

        <button type="submit">Save Review</button>

        {message && <p role="status">{message}</p>}
      </form>
    </section>
  );
}

export default ReviewForm;