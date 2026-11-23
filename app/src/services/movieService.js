// AI-assisted - see AI-USAGE.md #2
// Reusable TMDB data functions. Each returns MovieHub-shaped movies and accepts an
// AbortSignal so callers can cancel stale requests.
import { tmdbRequest } from '../api/tmdbClient.js'
import { getGenreMap } from './genreService.js'
import { mapMovie, mapMovieList } from './tmdbMapper.js'
import { discoverSortFor, sortMovies } from './sortOptions.js'

async function listMovies(path, params, signal) {
  const [payload, genreMap] = await Promise.all([
    tmdbRequest(path, { params, signal }),
    getGenreMap({ signal }),
  ])
  return { movies: mapMovieList(payload, genreMap), genreMap }
}

export async function getPopularMovies({ page = 1, signal } = {}) {
  const { movies } = await listMovies('/movie/popular', { language: 'en-US', page }, signal)
  return movies
}

// Browse with a genre and/or sort using TMDB's discover endpoint, so TMDB does the work.
// Rating sorts need a minimum vote count, otherwise obscure 10/10 films with 1 vote win.
// Newest sorts stop at today, so unreleased titles do not fill the top of the list.
export async function discoverMovies({ genreId, sort, page = 1, signal } = {}) {
  const params = {
    language: 'en-US',
    include_adult: false,
    page,
    sort_by: discoverSortFor(sort),
    with_genres: genreId,
  }
  if (sort === 'rating') params['vote_count.gte'] = 200
  if (sort === 'newest') {
    params['primary_release_date.lte'] = new Date().toISOString().slice(0, 10)
    params['vote_count.gte'] = 10
  }
  const { movies } = await listMovies('/discover/movie', params, signal)
  return movies
}

// TMDB's search endpoint cannot filter or sort, so the genre filter and sort are applied
// here to the results it returns.
export async function searchMovies(query, { page = 1, signal, genreId, sort } = {}) {
  const trimmed = typeof query === 'string' ? query.trim() : ''
  if (!trimmed) return []
  const { movies, genreMap } = await listMovies(
    '/search/movie',
    { query: trimmed, include_adult: false, language: 'en-US', page },
    signal,
  )
  const genreName = genreId ? genreMap.get(Number(genreId)) : null
  const filtered = genreName ? movies.filter((movie) => movie.genres.includes(genreName)) : movies
  return sortMovies(filtered, sort)
}

export async function getMovieDetails(id, { signal } = {}) {
  const payload = await tmdbRequest(`/movie/${id}`, { params: { language: 'en-US' }, signal })
  return mapMovie(payload)
}
