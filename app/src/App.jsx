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

  const selectedMovie = movies.find((movie) => movie.id === selectedMovieId)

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
      <Navbar />

      <main>
        {selectedMovieId !== null ? (
          <MovieDetail
            movie={selectedMovie}
            onBack={() => setSelectedMovieId(null)}
          />
        ) : (
          <>
            <h1>MovieHub</h1>

            <SearchBar />

            <section className="movie-section">
              <h2>Popular Movies</h2>

              <MovieGrid
                movies={movies}
                onSelect={setSelectedMovieId}
                isSaved={isSaved}
                onAddToWatchlist={addMovie}
              />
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