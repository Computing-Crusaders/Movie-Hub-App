// AI-assisted - see AI-USAGE.md #2
// Shared genre helper: loads TMDB's genre list once (id -> name) and caches it for the session.
import { tmdbRequest } from '../api/tmdbClient.js'

let cachedGenres = null

export function genresToMap(payload) {
  const list = payload && Array.isArray(payload.genres) ? payload.genres : []
  return new Map(list.filter((genre) => genre && genre.id != null).map((genre) => [genre.id, genre.name]))
}

// Resolves to Map(id -> name). Failures are not cached, so a later call retries.
export async function getGenreMap({ signal } = {}) {
  if (cachedGenres) return cachedGenres
  const payload = await tmdbRequest('/genre/movie/list', { params: { language: 'en-US' }, signal })
  cachedGenres = genresToMap(payload)
  return cachedGenres
}

// Resolves to [{ id, name }] in TMDB's order, for the genre dropdown.
export async function getGenres({ signal } = {}) {
  const map = await getGenreMap({ signal })
  return [...map].map(([id, name]) => ({ id, name }))
}

export function resetGenreCache() {
  cachedGenres = null
}
