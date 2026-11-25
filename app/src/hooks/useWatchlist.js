// AI-assisted - see AI-USAGE.md #4
import { useEffect, useState } from 'react'

function readWatchlist(key) {
  if (!key) return []

  try {
    const saved = localStorage.getItem(key)
    const movies = saved ? JSON.parse(saved) : []
    return Array.isArray(movies) ? movies : []
  } catch {
    return []
  }
}

export function useWatchlist(userId, loading) {
  const key = loading
    ? null
    : userId
      ? `moviehub-watchlist:user:${userId}`
      : 'moviehub-watchlist'

  const [state, setState] = useState(() => ({
    key,
    movies: readWatchlist(key),
  }))

  // Load the correct watchlist when the active account changes.
  if (state.key !== key) {
    setState({ key, movies: readWatchlist(key) })
  }

  const savedMovies =
    state.key === key ? state.movies : readWatchlist(key)

  useEffect(() => {
    if (!key || state.key !== key) return

    try {
      localStorage.setItem(key, JSON.stringify(state.movies))
    } catch {
      // Keep working in memory if browser storage is unavailable.
    }
  }, [key, state])

  function setSavedMovies(update) {
    setState((current) => {
      if (current.key !== key) return current

      const movies =
        typeof update === 'function'
          ? update(current.movies)
          : update

      return { key, movies }
    })
  }

  return [savedMovies, setSavedMovies]
}
