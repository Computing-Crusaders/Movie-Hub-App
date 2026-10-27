import MovieCard from "./MovieCard";

function MovieGrid({ movies, onSelect }) {
  if (movies.length === 0) {
    return <p className="empty-state">No movies to show.</p>;
  }



  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} onSelect={onSelect} />
      ))}
      
    </div>
  );
}

export default MovieGrid;