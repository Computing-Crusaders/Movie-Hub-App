// AI-assisted - see AI-USAGE.md #3
import MovieCard from "./MovieCard";

function MovieGrid({ movies, isSaved, onAddToWatchlist }) {
  if (movies.length === 0) {
    return <p className="empty-state">No movies to show.</p>;
  }

  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          isSaved={isSaved ? isSaved(movie.id) : false}
          onAddToWatchlist={onAddToWatchlist}
        />
      ))}
    </div>
  );
}

export default MovieGrid;