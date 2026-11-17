// AI-assisted - see AI-USAGE.md #3
import { useEffect, useState } from 'react'
import { getMovieDetails } from '../services/movieService.js'

// Loads one movie for the detail route. Returns { status, movie, error, retry }.
// status is 'loading' | 'success' | 'error'. The AbortController cancels the old
// request when the id changes or the page closes, so a slow response can't overwrite a newer one.
export function useMovieById(id) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ key: null, movie: null, error: null })

  const isValidId = /^\d+$/.test(String(id ?? ''))
  const key = `${id}:${attempt}`

  useEffect(() => {
    if (!isValidId) return undefined
    const controller = new AbortController()

    getMovieDetails(id, { signal: controller.signal })
      .then((movie) => {
        if (!controller.signal.aborted) setResult({ key, movie, error: null })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key, movie: null, error })
      })

    return () => controller.abort()
  }, [id, isValidId, key])

  const retry = () => setAttempt((count) => count + 1)

  if (!isValidId) {
    return { status: 'error', movie: null, error: new Error("That movie link isn't valid."), retry }
  }
  if (result.key !== key) return { status: 'loading', movie: null, error: null, retry }
  if (result.error) return { status: 'error', movie: null, error: result.error, retry }
  return { status: 'success', movie: result.movie, error: null, retry }
}