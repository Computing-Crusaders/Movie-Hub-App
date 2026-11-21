import './SearchBar.css'

function SearchBar({ searchQuery, onSearchChange }) {
  function handleSearchChange(event) {
    onSearchChange(event.target.value)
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
    </section>
  )
}

export default SearchBar