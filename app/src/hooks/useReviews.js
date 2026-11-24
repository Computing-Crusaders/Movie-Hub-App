// AI-assisted - see AI-USAGE.md
import { useCallback, useState } from 'react'
import { isValidReview } from '../utils/reviewValidation'

const STORAGE_PREFIX = 'moviehub-reviews-'
const GUEST = 'guest'

export function reviewsStorageKey(userId) {
  return `${STORAGE_PREFIX}${userId ?? GUEST}`
}

function isStoredEntry(entry) {
  return (
    typeof entry === 'object' &&
    entry !== null &&
    typeof entry.rating === 'number' &&
    typeof entry.review === 'string' &&
    isValidReview(entry)
  )
}

// Never throws: blocked storage or corrupted JSON just means "no saved reviews".
function loadReviews(userId) {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(reviewsStorageKey(userId)) || '{}')
  } catch {
    return {}
  }

  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) {
    return {}
  }

  const reviews = {}
  for (const [movieId, entry] of Object.entries(saved)) {
    if (isStoredEntry(entry)) {
      reviews[movieId] = entry
    }
  }
  return reviews
}

function storeReviews(userId, reviews) {
  try {
    localStorage.setItem(reviewsStorageKey(userId), JSON.stringify(reviews))
    return true
  } catch {
    return false
  }
}

// Returns [reviews, saveReview]. `reviews` maps movie id -> { rating, review }
// for the given user (or for guests when userId is null/undefined).
export function useReviews(userId) {
  const owner = userId ?? GUEST
  const [loaded, setLoaded] = useState(() => ({
    owner,
    reviews: loadReviews(owner),
  }))

  // When the user changes (login/logout), reload during render instead of in an effect
  let current = loaded
  if (loaded.owner !== owner) {
    current = { owner, reviews: loadReviews(owner) }
    setLoaded(current)
  }

  const saveReview = useCallback(
    (movieId, { rating, review }) => {
      const entry = {
        rating: Number(rating),
        review: String(review ?? '').trim(),
      }
      if (!isValidReview(entry)) return false

      const next = { ...loadReviews(owner), [String(movieId)]: entry }
      if (!storeReviews(owner, next)) return false

      setLoaded({ owner, reviews: next })
      return true
    },
    [owner]
  )

  return [current.reviews, saveReview]
}
