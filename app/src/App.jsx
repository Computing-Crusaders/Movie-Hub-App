import { useState } from 'react'
import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import MovieGrid from './components/MovieGrid'
import MovieDetail from './components/MovieDetail'
import Watchlist from './components/Watchlist'
import movies from './data/movies'
import './App.css'

function App() {
  const [savedMovies, setSavedMovies] = useState([])
  const [selectedMovieId, setSelectedMovieId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const selectedMovie = movies.find((movie) => movie.id === selectedMovieId)

  const trimmedQuery = searchQuery.trim()
  const filteredMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(trimmedQuery.toLowerCase())
  )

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
        {selectedMovieId !== null ? (
          <MovieDetail
          movie={selectedMovie}
          onBack={() => setSelectedMovieId(null)}
          onAdd={addMovie}
          onRemove={removeMovie}
          isSaved={isSaved(selectedMovie.id)}
          />
        ) : (
          <>
            <h1>MovieHub</h1>

            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            <section className="movie-section">
              <h2>{trimmedQuery ? 'Search Results' : 'Popular Movies'}</h2>

              <p className="search-status" aria-live="polite">
                {trimmedQuery &&
                  `${filteredMovies.length} ${
                    filteredMovies.length === 1 ? 'movie' : 'movies'
                  } found for "${trimmedQuery}"`}
              </p>

              {filteredMovies.length === 0 ? (
                <div className="empty-state">
                  <p>No movies match "{trimmedQuery}".</p>
                  <button type="button" onClick={() => setSearchQuery('')}>
                    Clear search
                  </button>
                </div>
              ) : (
                <MovieGrid
                  movies={filteredMovies}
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
    </>
  )
}

export default App