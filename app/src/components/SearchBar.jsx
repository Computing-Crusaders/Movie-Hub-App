import { useState } from 'react'

function SearchBar() {
  const [searchQuery, setSearchQuery] = useState('')

  function handleSearchChange(event) {
    setSearchQuery(event.target.value)
  }

  return (
    <section className="search-section">
      <label htmlFor="movie-search">Search movies</label>

      <input
        id="movie-search"
        type="search"
        value={searchQuery}
        onChange={handleSearchChange}
        placeholder="Search by movie title"
      />

      {searchQuery && (
        <p className="search-status">
          Searching for: {searchQuery}
        </p>
      )}
    </section>
  )
}

export default SearchBar