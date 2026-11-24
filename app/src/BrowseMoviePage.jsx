import { useState } from 'react'
import SearchBar from './components/SearchBar'
import MovieGrid from './components/MovieGrid'
import MovieDetailPage from './components/MovieDetailPage'
import TmdbAttribution from './components/TmdbAttribution'
import { useMovies } from './hooks/useMovies'
import { getGenreMap } from './services/genreService.js'

function BrowseMoviePage() {
    const [searchQuery, setSearchQuery] = useState('')
    const trimmedQuery = searchQuery.trim()
    const { movies, status, error, retry } = useMovies(searchQuery)

    const movie_genres_map = getGenreMap();
    const unique_movie_genres = Array.from(
      movie_genres_map.flatMap(movie => movie.genres).map(genre.id, genre)
    ).values();
    const [selectedGenre, setSelectedGenre] = useState('');

    const selected_genre_prompt = (
      <div>
        <select id="" value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)}>
          <option value="" disabled>--Select A Genre</option>
          {unique_movie_genres.map((genre) => (
            <option key={genre} value={fruit}>
              {genre}
            </option>
          ))}
        </select>
      </div>
    );

    const browsePage = (
    <>
      <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
        MovieHub
      </h1>

      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        setGenreParams={selected_genre_prompt}
      />

      <section className="movie-section">
        <h2>{trimmedQuery ? 'Search Results' : 'Popular Movies'}</h2>

        <p className="search-status" aria-live="polite">
          {trimmedQuery && status === 'success' &&
            `${movies.length} ${
              movies.length === 1 ? 'movie' : 'movies'
            } found for "${trimmedQuery}"`}
        </p>

        {status === 'loading' && (
          <p className="empty-state" role="status">Loading movies...</p>
        )}

        {status === 'error' && (
          <div className="empty-state" role="alert">
            <p>{error.message}</p>
            <button type="button" onClick={retry}>
              Try again
            </button>
          </div>
        )}

        {status === 'success' && movies.length === 0 && (
          <div className="empty-state">
            <p>
              {trimmedQuery
                ? `No movies match "${trimmedQuery}".`
                : 'No movies to show right now.'}
            </p>
            {trimmedQuery && (
              <button type="button" onClick={() => setSearchQuery('')}>
                Clear search
              </button>
            )}
          </div>
        )}

        {status === 'success' && movies.length > 0 && (
          <MovieGrid
            movies={movies}
            isSaved={isSaved}
            onAddToWatchlist={addMovie}
          />
        )}
      </section>
      </>
  )

  return (
    <>

      <main>
        {/* AI-assisted - see AI-USAGE.md #3 */}
        <Routes>
          <Route path="/" element={browsePage} />
          <Route
            path="/movie/:id"
            element={
              <MovieDetailPage
                onAdd={addMovie}
                onRemove={removeMovie}
                isSaved={isSaved}
              />
            }
          />
          <Route
            path="*"
            element={
              <section className="empty-state">
                <h1>Page not found</h1>
                <p>That page doesn't exist.</p>
                <Link to="/">Back to Movies</Link>
              </section>
            }
          />
        </Routes>
      </main>

      <TmdbAttribution />
    </>
  )
}