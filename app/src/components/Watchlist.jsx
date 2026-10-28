function Watchlist({ movies = [], onRemove }) {
  return (
    <section id="watchlist" aria-labelledby="watchlist-heading">
      <section className="hero">
        <h2 id="watchlist-heading">My Watchlist</h2>
        <p>Movies you have saved to watch later.</p>
      </section>

      <section className="movie-section">
        <h2>Saved Movies</h2>

        {movies.length === 0 ? (
          <p className="empty-state">No movies saved yet.</p>
        ) : (
          <div className="movie-grid">
            {movies.map((movie) => (
              <article className="movie-card" key={movie.id}>
                <div className="movie-card-content">
                  <h3>{movie.title}</h3>
                  <button
                    type="button"
                    onClick={() => onRemove(movie.id)}
                  >
                    Remove from Watchlist
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}

export default Watchlist