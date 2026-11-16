import { useState } from 'react'
import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import MovieGrid from './components/MovieGrid'
import MovieDetail from './components/MovieDetail'
import Watchlist from './components/Watchlist'
import TmdbAttribution from './components/TmdbAttribution'
import { useMovies } from './hooks/useMovies'
import { useMovieDetails } from './hooks/useMovieDetails'
import './App.css'

function App() {
  const [savedMovies, setSavedMovies] = useState([])
  const [selectedMovieId, setSelectedMovieId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  // AI-assisted - see AI-USAGE.md #2
  // Movies now come from TMDB (popular, or search results for the current query).
  const trimmedQuery = searchQuery.trim()
  const { movies, status, error, retry } = useMovies(searchQuery)

  // The selected movie comes from the last loaded list or the watchlist; TMDB list
  // results have no runtime, so full details are fetched and merged in.
  const listedMovie =
    movies.find((movie) => movie.id === selectedMovieId) ??
    savedMovies.find((movie) => movie.id === selectedMovieId)
  const movieDetails = useMovieDetails(listedMovie ? selectedMovieId : null)
  const selectedMovie = listedMovie && { ...listedMovie, ...movieDetails }

  function addMovie(movie) {
    setSavedMovies((current) =>
      current.some((saved) => saved.id === movie.id)
        ? current
        : [...current, movie]
    )
  }

  function removeMovie(id) {
    setSavedMovies((current) =>
      current.filter((movie) => movie.id !== id)
    )
  }

  function isSaved(id) {
    return savedMovies.some((saved) => saved.id === id)
  }

  return (
    <>
      <Navbar onBrowse={() => setSelectedMovieId(null)} />

      <main>
        {selectedMovie ? (
          <MovieDetail
          movie={selectedMovie}
          onBack={() => setSelectedMovieId(null)}
          onAdd={addMovie}
          onRemove={removeMovie}
          isSaved={isSaved(selectedMovie.id)}
          />
        ) : (
          <>
            <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
              MovieHub
            </h1>

            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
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
                  onSelect={setSelectedMovieId}
                  isSaved={isSaved}
                  onAddToWatchlist={addMovie}
                />
              )}
            </section>

            <Watchlist
              movies={savedMovies}
              onRemove={removeMovie}
            />
          </>
        )}
      </main>

      <TmdbAttribution />
    </>
  )
}

export default App