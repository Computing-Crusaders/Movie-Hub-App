function MovieCard({ movie,onSelect, isSaved, onAddToWatchlist }) {
  return (
    <article className="movie-card">
      <img src={movie.poster} alt = {`Poster for ${movie.title}`} />

      <div className = "movie-card-content">
        <h3>
          <button
            type="button"
            className="movie-card-title"
            onClick={() => onSelect(movie.id)}
          >
            {movie.title}
          </ button>

        </h3>
        <p>{movie.year}</p>
        <p>TMDB Rating: {movie.rating}/10</p>

        {onAddToWatchlist && (
          <button
            type="button"
            onClick={() => onAddToWatchlist(movie)}
            disabled={isSaved}
            aria-label={`Add ${movie.title} to watchlist`}
          >
            {isSaved ? 'Already Saved' : 'Add to Watchlist'}
          </button>
        )}
      </div>
    </article>
  );
}

export default MovieCard;