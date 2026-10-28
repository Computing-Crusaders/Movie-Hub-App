import { useState } from 'react'
import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import MovieGrid from './components/MovieGrid'
import MovieDetail from './components/MovieDetail'
import Watchlist from './components/Watchlist'
import './App.css'


// Temporary movie data until the shared mock movie data is merged
const availableMovies = [
  {
    id: 1,
    title: 'Interstellar',
    year: 2014,
    runtime: 169,
    genres: ['Adventure', 'Drama', 'Science Fiiction'],
    rating: 8.7,
    poster: '',
    overview: 'A team of exeplorers travels through a wormhole in search of a new home for humanity.',
  },
  {
    id: 2,
    title: 'Oppenheimer',
    year: 2023,
    runtime: 180,
    genres: ['Drama', 'History'],
    rating: 8.1,
    poster: '',
    overview:
      'The story of J. Robert Oppenheimer and his role in developing the atomic bomb during World War II, and the consequences that followed for him and the world.',
  },
  {
    id: 3,
    title: 'The Dark Knight',
    year: 2008,
    runtime: 152,
    genres: ['Action', 'Crime', 'Drama'],
    rating: 9.0,
    poster: '',
    overview:
      "Batman faces a new threat to Gotham City as the Joker creates chaos and forces Batman, Harvey Dent, and the city's police to confront difficult choices about justice and morality.",
  },
  {
    id: 4,
    title: 'Dune: Part Two',
    year: 2024,
    runtime: 166,
    genres: ['Action', 'Adventure', 'Science Fiction'],
    rating: 8.2,
    poster: '',
    overview: 'Paul Atreides unites with the Fremen while seeking revenge against those who destroyed his family.',
  },
]

function App() {
  const [savedMovies, setSavedMovies] = useState([])
  const [selectedMovieId, setSelectedMovieId] = useState(null)

  const selectedMovie = availableMovies.find((movie) => movie.id === selectedMovieId)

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
                movies={availableMovies}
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