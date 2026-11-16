import { useState } from "react";
import ReviewForm from "./ReviewForm";

const PREVIEW_LENGTH = 150;

function MovieDetail({ movie, onBack, onAdd, onRemove, isSaved }) {
  const [showFullOverview, setShowFullOverview] = useState(false);

  if (!movie) {
    return (
      <section className="empty-state">
        <h1>Movie not found</h1>
        <p>We couldn't find that movie. Go back and pick another one.</p>
        <button type="button" onClick={onBack}>
          ← Back to Movies
        </button>
      </section>
    );
  }

  const isLongOverview = movie.overview.length > PREVIEW_LENGTH;

  const overviewText =
    showFullOverview || !isLongOverview
      ? movie.overview
      : movie.overview.slice(0, PREVIEW_LENGTH) + "...";

  return (
    <>
      <button type="button" className="back-link" onClick={onBack}>
        ← Back to Movies
      </button>

      <section className="movie-detail" aria-labelledby="movie-title">
        <div className="movie-detail-poster">
          <img src={movie.poster} alt={`Poster for ${movie.title}`} />
        </div>

        <div className="movie-detail-info">
          <h1 id="movie-title">{movie.title}</h1>

          <p className="movie-meta">
            {movie.year} • {movie.runtime} min • {movie.genres.join(", ")}
          </p>

          <p className="movie-rating">
            TMDB Rating: {movie.rating}/10
          </p>

          <button
            type="button"
            onClick={() =>
              isSaved ? onRemove(movie.id) : onAdd(movie)
            }
          >
            {isSaved ? "Remove from Watchlist" : "Add to Watchlist"}
          </button>

          <h2>Overview</h2>
          <p>{overviewText}</p>

          {isLongOverview && (
            <button
              type="button"
              onClick={() => setShowFullOverview(!showFullOverview)}
              aria-expanded={showFullOverview}
            >
              {showFullOverview ? "Show less" : "Read more"}
            </button>
          )}

          <ReviewForm
            key={movie.id}
            movieId={movie.id}
          />
        </div>
      </section>
    </>
  );
}

export default MovieDetail;