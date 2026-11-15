// AI-assisted - see AI-USAGE.md #2
import { useEffect, useState } from 'react'
import { getMovieDetails } from '../services/movieService.js'

// Fetches full details (runtime, genres) for the selected movie. List responses from TMDB
// do not include runtime. Returns null until loaded; on failure the caller keeps using the
// list data, so the detail page still works.
export function useMovieDetails(id) {
  const [details, setDetails] = useState(null)

  useEffect(() => {
    if (id === null || id === undefined) return undefined
    const controller = new AbortController()
    getMovieDetails(id, { signal: controller.signal })
      .then((loaded) => {
        if (!controller.signal.aborted) setDetails(loaded)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [id])

  return details && details.id === id ? details : null
}
