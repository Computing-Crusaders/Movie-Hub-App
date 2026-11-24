// AI-assisted - see AI-USAGE.md #7
import { SORT_OPTIONS } from '../services/sortOptions.js'
import './FilterBar.css'

function FilterBar({ genres, genreId, sort, onGenreChange, onSortChange }) {
  return (
    <section className="filter-bar" aria-label="Filter and sort movies">
      <div className="filter-field">
        <label htmlFor="genre-filter">Genre</label>
        <select
          id="genre-filter"
          value={genreId}
          onChange={(event) => onGenreChange(event.target.value)}
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={String(genre.id)}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="sort-order">Sort by</label>
        <select id="sort-order" value={sort} onChange={(event) => onSortChange(event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </section>
  )
}

export default FilterBar
