
function Watchlist({ movies = [], onRemove }) {
  return (
    <main>
      <section className="hero">
        <h1>My Watchlist</h1>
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
    </main>
  )
}

export default Watchlist
