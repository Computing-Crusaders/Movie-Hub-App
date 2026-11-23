// AI-assisted - see AI-USAGE.md #7
import { useEffect, useState } from 'react'
import { getGenres } from '../services/genreService.js'

// Loads TMDB's genre list for the filter dropdown. If it fails, the dropdown simply shows
// "All genres" only; the rest of the page keeps working.
export function useGenres() {
  const [genres, setGenres] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    getGenres({ signal: controller.signal })
      .then((list) => {
        if (!controller.signal.aborted) setGenres(list)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  return genres
}
