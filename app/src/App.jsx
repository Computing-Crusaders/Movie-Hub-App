
import { useState } from 'react'
import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import Watchlist from './components/Watchlist'
import ReviewForm from './components/ReviewForm'
import './App.css'

function App() {
  const [savedMovies, setSavedMovies] = useState([])
  const [selectedMovie, setSelectedMovie] = useState(null)

  // Temporary movie data until the shared mock movie data is merged
  const availableMovies = [
    { id: 1, title: 'Interstellar' },
    { id: 2, title: 'Oppenheimer' },
    { id: 3, title: 'The Dark Knight' },
    { id: 4, title: 'Dune: Part Two' },
  ]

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

  return (
    <>
      <Navbar />

      <main>
        <h1>MovieHub</h1>

        <SearchBar />

        <section className="movie-section">
          <h2>Available Movies</h2>

          {availableMovies.map((movie) => (
            <div key={movie.id}>
              <p>{movie.title}</p>

              <button
                type="button"
                onClick={() => addMovie(movie)}
                disabled={savedMovies.some(
                  (saved) => saved.id === movie.id
                )}
              >
                {savedMovies.some((saved) => saved.id === movie.id)
                  ? 'Already Saved'
                  : 'Add to Watchlist'}
              </button>

              <button
                type="button"
                onClick={() => setSelectedMovie(movie)}
              >
                Rate / Review
              </button>
            </div>
          ))}
        </section>

        {selectedMovie && (
          <section className="movie-section">
            <h2>Review: {selectedMovie.title}</h2>

            <ReviewForm
              key={selectedMovie.id}
              movieId={selectedMovie.id}
            />

            <button
              type="button"
              onClick={() => setSelectedMovie(null)}
            >
              Close Review
            </button>
          </section>
        )}

        <Watchlist
          movies={savedMovies}
          onRemove={removeMovie}
        />
      </main>
    </>
  )
}

export default App
