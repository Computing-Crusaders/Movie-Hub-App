// AI-assisted - see AI-USAGE.md #2
// Reusable TMDB data functions. Each returns MovieHub-shaped movies and accepts an
// AbortSignal so callers can cancel stale requests.
import { tmdbRequest } from '../api/tmdbClient.js'
import { getGenreMap } from './genreService.js'
import { mapMovie, mapMovieList } from './tmdbMapper.js'

async function listMovies(path, params, signal) {
  const [payload, genreMap] = await Promise.all([
    tmdbRequest(path, { params, signal }),
    getGenreMap({ signal }),
  ])
  return mapMovieList(payload, genreMap)
}

export function getPopularMovies({ page = 1, signal } = {}) {
  return listMovies('/movie/popular', { language: 'en-US', page }, signal)
}

export function searchMovies(query, { page = 1, signal } = {}) {
  const trimmed = typeof query === 'string' ? query.trim() : ''
  if (!trimmed) return Promise.resolve([])
  return listMovies(
    '/search/movie',
    { query: trimmed, include_adult: false, language: 'en-US', page },
    signal,
  )
}

export async function getMovieDetails(id, { signal } = {}) {
  const payload = await tmdbRequest(`/movie/${id}`, { params: { language: 'en-US' }, signal })
  return mapMovie(payload)
}
