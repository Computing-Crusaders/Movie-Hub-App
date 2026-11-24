// AI-assisted - see AI-USAGE.md #2
import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_SORT } from '../services/sortOptions.js'
import { discoverMovies, getPopularMovies, searchMovies } from '../services/movieService.js'

export const SEARCH_DEBOUNCE_MS = 300

// Loads popular movies (empty query), TMDB discover results (genre or sort chosen, no query)
// or TMDB search results (non-empty query, filtered and sorted in the browser).
// - Typing is debounced so TMDB is not called on every keystroke.
// - Every request gets an AbortController; changing the query aborts the stale request,
//   and a late response from an aborted request is ignored.
// Returns { movies, status: 'loading' | 'success' | 'error', error, retry }.
// `movies` keeps the last loaded list while a new one loads (useful for the detail view).
export function useMovies(
  query,
  { genreId = '', sort = DEFAULT_SORT, debounceMs = SEARCH_DEBOUNCE_MS } = {},
) {
  const trimmed = query.trim()
  const [debounced, setDebounced] = useState(trimmed)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ key: null, movies: [], error: null })

  useEffect(() => {
    if (trimmed === debounced) return undefined
    const timer = setTimeout(() => setDebounced(trimmed), trimmed ? debounceMs : 0)
    return () => clearTimeout(timer)
  }, [trimmed, debounced, debounceMs])

  const key = `${attempt}:${debounced}:${genreId}:${sort}`

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    let request
    if (debounced) request = searchMovies(debounced, { signal, genreId, sort })
    else if (genreId || sort !== DEFAULT_SORT) request = discoverMovies({ genreId, sort, signal })
    else request = getPopularMovies({ signal })

    request
      .then((movies) => {
        if (signal.aborted) return
        setResult({ key, movies, error: null })
      })
      .catch((error) => {
        if (signal.aborted || (error && error.name === 'AbortError')) return
        setResult((previous) => ({ key, movies: previous.movies, error }))
      })

    return () => controller.abort()
  }, [key, debounced, genreId, sort])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  let status = 'success'
  if (trimmed !== debounced || result.key !== key) status = 'loading'
  else if (result.error) status = 'error'

  return { movies: result.movies, status, error: status === 'error' ? result.error : null, retry }
}
