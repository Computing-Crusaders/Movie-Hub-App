// AI-assisted - see AI-USAGE.md #2
// Converts TMDB JSON into MovieHub's internal movie shape (same fields as data/movies.js):
// { id, title, poster, year, releaseDate, rating, popularity, runtime, genres, overview }
// `poster` is always a usable image URL: the real TMDB poster, or an inline "No poster"
// placeholder when TMDB has none (so components never render a broken image).

export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'

const PLACEHOLDER_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 750">' +
  '<rect width="500" height="750" fill="#2a2a33"/>' +
  '<text x="250" y="375" fill="#b8b8c4" font-family="sans-serif" font-size="36" ' +
  'text-anchor="middle">No poster</text></svg>'

export const POSTER_PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(PLACEHOLDER_SVG)}`

export function posterUrl(posterPath, size = 'w500') {
  return posterPath ? `${TMDB_IMAGE_BASE_URL}/${size}${posterPath}` : null
}

export function yearFromDate(releaseDate) {
  if (typeof releaseDate !== 'string') return null
  const year = Number.parseInt(releaseDate.slice(0, 4), 10)
  return Number.isInteger(year) ? year : null
}

function roundTo(value, digits) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

// Detail responses have `genres: [{id, name}]`; list responses have `genre_ids: [id]`.
// `genreMap` is a Map(id -> name) used only for list responses.
export function genreNamesFor(raw, genreMap = new Map()) {
  if (Array.isArray(raw.genres)) {
    return raw.genres.map((genre) => genre && genre.name).filter(Boolean)
  }
  if (Array.isArray(raw.genre_ids)) {
    return raw.genre_ids.map((id) => genreMap.get(id)).filter(Boolean)
  }
  return []
}

export function mapMovie(raw, genreMap = new Map()) {
  const releaseDate = typeof raw.release_date === 'string' ? raw.release_date : ''
  return {
    id: raw.id,
    title: raw.title || raw.original_title || 'Untitled',
    poster: posterUrl(raw.poster_path) ?? POSTER_PLACEHOLDER,
    year: yearFromDate(releaseDate),
    releaseDate,
    rating: roundTo(raw.vote_average, 1),
    popularity: roundTo(raw.popularity, 1),
    runtime: typeof raw.runtime === 'number' && raw.runtime > 0 ? raw.runtime : null,
    genres: genreNamesFor(raw, genreMap),
    overview: typeof raw.overview === 'string' ? raw.overview : '',
  }
}

export function mapMovieList(payload, genreMap = new Map()) {
  const results = payload && Array.isArray(payload.results) ? payload.results : []
  return results.filter((raw) => raw && Number.isInteger(raw.id)).map((raw) => mapMovie(raw, genreMap))
}
