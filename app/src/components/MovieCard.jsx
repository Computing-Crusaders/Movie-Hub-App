// AI-assisted - see AI-USAGE.md #3
import { Link } from "react-router-dom";

function MovieCard({ movie, isSaved, onAddToWatchlist, onPreview }) {
  const buttonLabel = isSaved
    ? `${movie.title} is in your watchlist`
    : `Add ${movie.title} to watchlist`;

  return (
    <article className="movie-card">
      <div className="movie-card-poster">
        {onPreview ? (
          // AI-assisted - see AI-USAGE.md #8
          <button
            type="button"
            className="movie-card-poster-button"
            onClick={() => onPreview(movie)}
            aria-label={`Quick view: ${movie.title}`}
            aria-haspopup="dialog"
          >
            <img src={movie.poster} alt="" />
          </button>
        ) : (
          <img src={movie.poster} alt={`Poster for ${movie.title}`} />
        )}

        {onAddToWatchlist && (
          <button
            type="button"
            className="watchlist-icon-button"
            onClick={() => onAddToWatchlist(movie)}
            disabled={isSaved}
            aria-label={buttonLabel}
            title={buttonLabel}
          >
            <span aria-hidden="true">{isSaved ? "✓" : "+"}</span>
          </button>
        )}
      </div>

      <div className="movie-card-content">
        <h3>
          <Link to={`/movie/${movie.id}`} className="movie-card-title">
            {movie.title}
          </Link>
        </h3>
        <p className="movie-card-meta">
          {movie.year ?? "Year unknown"} • <span aria-hidden="true">★ </span>
          {movie.rating}/10
        </p>
      </div>
    </article>
  );
}

export default MovieCard;