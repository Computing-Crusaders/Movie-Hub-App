import { useState } from 'react'
import Navbar from './components/Navbar'
import Watchlist from './components/Watchlist'
import './App.css'

function App() {
  const [savedMovies, setSavedMovies] = useState([
    { id: 1, title: 'Interstellar' },
    { id: 2, title: 'Oppenheimer' }
  ])

  const availableMovies = [
    { id: 1, title: 'Interstellar' },
    { id: 2, title: 'Oppenheimer' },
    { id: 3, title: 'The Dark Knight' },
    { id: 4, title: 'Dune: Part Two' }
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

    <div>
      <Navbar />
      <h1>MovieHub</h1>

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
        </div>
      ))}

      <Watchlist
        movies={savedMovies}
        onRemove={removeMovie}
      />
    </div>
  )
}

export default App
