
function MovieCard({ movie, onSelect }) {
  return (
    <article className="movie-card">
      <img src={movie.poster} alt={`Poster for ${movie.title}`} />

      <div className="movie-card-content">
        <h3>
          <button
            type="button"
            className="movie-card-title"
            onClick={() => onSelect(movie.id)}
          >
            {movie.title}
          </button>
        </h3>
        <p>{movie.year}</p>
        <p>TMDB Rating: {movie.rating}/10</p>
      </div>
      
    </article>
  );
}

export default MovieCard;