import { useState } from 'react'
import './PreferencesForm.css'

const genres = [
  'Action',
  'Comedy',
  'Drama',
  'Horror',
  'Science Fiction',
  'Thriller',
  'Romance',
  'Animation',
]

// AI-assisted - see AI-USAGE.md #11
// `onSkip` lets a new user leave without choosing anything (nothing is saved).
function PreferencesForm({ username, onSave, onSkip }) {
  const [selectedGenres, setSelectedGenres] = useState([])
  const [minimumRating, setMinimumRating] = useState('Any')
  const [releasePeriod, setReleasePeriod] = useState('Any')
  const [message, setMessage] = useState('')

  function handleGenreChange(genre) {
    setSelectedGenres((currentGenres) =>
      currentGenres.includes(genre)
        ? currentGenres.filter((item) => item !== genre)
        : [...currentGenres, genre]
    )
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (selectedGenres.length === 0) {
      setMessage('Please select at least one favourite genre.')
      return
    }

    const preferences = {
      genres: selectedGenres,
      minimumRating,
      releasePeriod,
    }

    onSave(preferences)
  }

  return (
    <section className="preferences-panel">
      <h2>Welcome to MovieHub, {username}!</h2>

      <p>
        Tell us a little about the movies you enjoy.
      </p>

      <form
        className="preferences-form"
        onSubmit={handleSubmit}
      >
        <fieldset>
          <legend>Favourite genres</legend>

          <div className="genre-options">
            {genres.map((genre) => (
              <label key={genre}>
                <input
                  type="checkbox"
                  checked={selectedGenres.includes(genre)}
                  onChange={() => handleGenreChange(genre)}
                />

                {genre}
              </label>
            ))}
          </div>
        </fieldset>

        <label htmlFor="minimum-rating">
          Minimum preferred rating
        </label>

        <select
          id="minimum-rating"
          value={minimumRating}
          onChange={(event) =>
            setMinimumRating(event.target.value)
          }
        >
          <option value="Any">Any</option>
          <option value="6">6+</option>
          <option value="7">7+</option>
          <option value="8">8+</option>
        </select>

        <label htmlFor="release-period">
          Preferred release period
        </label>

        <select
          id="release-period"
          value={releasePeriod}
          onChange={(event) =>
            setReleasePeriod(event.target.value)
          }
        >
          <option value="Any">Any</option>
          <option value="Recent">Recent movies</option>
          <option value="Older">Older movies</option>
        </select>

        <div className="preferences-actions">
          <button type="submit">
            Save Preferences
          </button>

          {onSkip && (
            <button
              type="button"
              className="preferences-skip"
              onClick={onSkip}
            >
              Skip for now
            </button>
          )}
        </div>
      </form>

      {message && (
        <p
          className="preferences-message"
          aria-live="polite"
        >
          {message}
        </p>
      )}
    </section>
  )
}

export default PreferencesForm