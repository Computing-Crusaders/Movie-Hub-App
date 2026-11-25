// AI-assisted - see AI-USAGE.md #13

import { Link } from 'react-router-dom'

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
            {movies.filter(movie => movie?.id != null).map((movie) => (
              <article className="movie-card" key={movie.id}>
                <Link
                  to={`/movie/${movie.id}`}
                  aria-label={`View details for ${movie.title}`}
                  style={{
                    display: 'block',
                    color: 'inherit',
                    textDecoration: 'none'
                  }}
                >
                  {movie.poster ? (
                    <img
                      src={movie.poster}
                      alt={`${movie.title} poster`}
                      loading="lazy"
                      style={{
                        width: '100%',
                        aspectRatio: '2 / 3',
                        objectFit: 'cover',
                        display: 'block'
                      }}
                    />
                  ) : (
                    <div className="empty-state">
                      No poster available
                    </div>
                  )}

                  <div className="movie-card-content">
                    <h3>{movie.title}</h3>
                    <p>
                      {movie.year || 'Year unavailable'}
                      {typeof movie.rating === 'number'
                        ? ` · ★ ${movie.rating}/10`
                        : ''}
                    </p>
                  </div>
                </Link>

                <div className="movie-card-content">
                  <button
                    type="button"
                    onClick={() => onRemove(movie.id)}
                    aria-label={`Remove ${movie.title} from Watchlist`}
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
