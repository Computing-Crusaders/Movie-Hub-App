import { useAuth } from './hooks/useAuth'
import { useWatchlist } from './hooks/useWatchlist'
import { lazy, Suspense, useState } from 'react'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import FilterBar from './components/FilterBar'
import MovieGrid from './components/MovieGrid'
import MovieDetailPage from './components/MovieDetailPage'
import Watchlist from './components/Watchlist'
import LoginPage from './components/LoginPage'
import TmdbAttribution from './components/TmdbAttribution'
import { useMovies } from './hooks/useMovies'
import { useGenres } from './hooks/useGenres'
import { DEFAULT_SORT } from './services/sortOptions.js'
import './App.css'
import Hero from './components/Hero'

// AI-assisted - see AI-USAGE.md #15
// The stats page pulls in Recharts, so it loads on demand instead of with the main bundle.
const StatsPage = lazy(() => import('./components/StatsPage'))

function App() {
  const navigate = useNavigate()
 
  const { user, loading } = useAuth()
  const [savedMovies, setSavedMovies] = useWatchlist(user?.id, loading)
 
  const [searchQuery, setSearchQuery] = useState('')
  // AI-assisted - see AI-USAGE.md #7
  const [genreId, setGenreId] = useState('')
  const [sort, setSort] = useState(DEFAULT_SORT)
  const genres = useGenres()
  const genreName = genres.find((genre) => String(genre.id) === genreId)?.name
  const filtersActive = Boolean(genreId) || sort !== DEFAULT_SORT

  // AI-assisted - see AI-USAGE.md #2
  // Movies now come from TMDB (popular, or search results for the current query).
  const trimmedQuery = searchQuery.trim()
  const { movies, status, error, retry } = useMovies(searchQuery, { genreId, sort })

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

  const browsePage = (
    <>
      <Hero />

      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <FilterBar
        genres={genres}
        genreId={genreId}
        sort={sort}
        onGenreChange={setGenreId}
        onSortChange={setSort}
      />

      <section className="movie-section">
        <h2>
          {trimmedQuery
            ? 'Search Results'
            : genreName
              ? `${genreName} Movies`
              : filtersActive
                ? 'Movies'
                : 'Popular Movies'}
        </h2>

        <p className="search-status" aria-live="polite">
          {trimmedQuery && status === 'success' &&
            `${movies.length} ${
              movies.length === 1 ? 'movie' : 'movies'
            } found for "${trimmedQuery}"${genreName ? ` in ${genreName}` : ''}`}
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
                ? `No movies match "${trimmedQuery}"${genreName ? ` in ${genreName}` : ''}.`
                : 'No movies to show right now.'}
            </p>
            {trimmedQuery && (
              <button type="button" onClick={() => setSearchQuery('')}>
                Clear search
              </button>
            )}
            {genreId && (
              <button type="button" onClick={() => setGenreId('')}>
                Show all genres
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
      <Navbar onBrowse={() => navigate('/')} />

      <main>
        {/* AI-assisted - see AI-USAGE.md #3 */}
        <Routes>
          <Route path="/" element={browsePage} />
          <Route
          path="/watchlist"
          element={
             <Watchlist
              movies={savedMovies}
              onRemove={removeMovie}
                  />
                    }
                    />

          <Route
            path="/stats"
            element={
              <Suspense
                fallback={<p className="empty-state" role="status">Loading stats...</p>}
              >
                <StatsPage movies={savedMovies} />
              </Suspense>
            }
          />

          <Route path="/login" element={<LoginPage />} />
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

export default App