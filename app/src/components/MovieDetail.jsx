// AI-assisted - see AI-USAGE.md #3
import { useState } from "react";
import { Link } from "react-router-dom";
import ReviewForm from "./ReviewForm";
import SavedReview from "./SavedReview";

const PREVIEW_LENGTH = 150;

function MovieDetail({
  movie,
  onAdd,
  onRemove,
  isSaved,
  savedReview = null,
  onSaveReview,
  reviewsLoading = false,
}) {
  const [showFullOverview, setShowFullOverview] = useState(false);

  if (!movie) {
    return (
      <section className="empty-state">
        <h1>Movie not found</h1>
        <p>We couldn't find that movie. Go back and pick another one.</p>
        <Link to="/" className="back-link">← Back to Movies</Link>
      </section>
    );
  }

  const isLongOverview = movie.overview.length > PREVIEW_LENGTH;
  const overviewText =
    showFullOverview || !isLongOverview
      ? movie.overview
      : movie.overview.slice(0, PREVIEW_LENGTH) + "...";

  // Only show the parts TMDB actually has (some movies have no runtime or genres)
  const meta = [
    movie.year,
    movie.runtime ? `${movie.runtime} min` : null,
    movie.genres.join(", "),
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <>
      <Link to="/" className="back-link">← Back to Movies</Link>

      <section className="movie-detail" aria-labelledby="movie-title">
        <div className="movie-detail-poster">
          <img src={movie.poster} alt={`Poster for ${movie.title}`} />
        </div>

        <div className="movie-detail-info">
          <h1 id="movie-title">{movie.title}</h1>

          {meta && <p className="movie-meta">{meta}</p>}

          <p className="movie-rating">TMDB Rating: {movie.rating}/10</p>

          <button
            type="button"
            onClick={() => (isSaved ? onRemove(movie.id) : onAdd(movie))}
          >
            {isSaved ? "Remove from Watchlist" : "Add to Watchlist"}
          </button>

          <h2>Overview</h2>
          <p>{overviewText || "No overview available."}</p>

          {isLongOverview && (
            <button
              type="button"
              onClick={() => setShowFullOverview(!showFullOverview)}
              aria-expanded={showFullOverview}
            >
              {showFullOverview ? "Show less" : "Read more"}
            </button>
          )}

          {/* Wait for the login check so a logged-in user's review isn't shown as a guest's */}
          {!reviewsLoading && (
            <>
              <SavedReview review={savedReview} />
              <ReviewForm
                key={movie.id}
                movieId={movie.id}
                savedReview={savedReview}
                onSave={onSaveReview}
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default MovieDetail;