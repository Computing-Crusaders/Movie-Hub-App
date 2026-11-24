// AI-assisted - see AI-USAGE.md #3
import { useState } from "react";
import MovieCard from "./MovieCard";
import QuickView from "./QuickView";

function MovieGrid({ movies, isSaved, onAddToWatchlist }) {
  // AI-assisted - see AI-USAGE.md #8
  const [previewMovie, setPreviewMovie] = useState(null);

  if (movies.length === 0) {
    return <p className="empty-state">No movies to show.</p>;
  }

  return (
    <>
      <div className="movie-grid">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            isSaved={isSaved ? isSaved(movie.id) : false}
            onAddToWatchlist={onAddToWatchlist}
            onPreview={setPreviewMovie}
          />
        ))}
      </div>

      {previewMovie && (
        <QuickView
          movie={previewMovie}
          isSaved={isSaved ? isSaved(previewMovie.id) : false}
          onAddToWatchlist={onAddToWatchlist}
          onClose={() => setPreviewMovie(null)}
        />
      )}
    </>
  );
}

export default MovieGrid;