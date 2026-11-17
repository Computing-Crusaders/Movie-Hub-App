// AI-assisted - see AI-USAGE.md #3
import { Link } from "react-router-dom";

function MovieCard({ movie, isSaved, onAddToWatchlist }) {
  return (
    <article className="movie-card">
      <img src={movie.poster} alt={`Poster for ${movie.title}`} />

      <div className="movie-card-content">
        <h3>
          <Link to={`/movie/${movie.id}`} className="movie-card-title">
            {movie.title}
          </Link>
        </h3>
        <p>{movie.year ?? "Year unknown"}</p>
        <p>TMDB Rating: {movie.rating}/10</p>

        {onAddToWatchlist && (
          <button
            type="button"
            onClick={() => onAddToWatchlist(movie)}
            disabled={isSaved}
            aria-label={`Add ${movie.title} to watchlist`}
          >
            {isSaved ? "Already Saved" : "Add to Watchlist"}
          </button>
        )}
      </div>
    </article>
  );
}

export default MovieCard;