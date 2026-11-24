// AI-assisted - see AI-USAGE.md
import { useCallback, useEffect, useState } from 'react'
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

function loadReviews(userId) {
  const saved = JSON.parse(localStorage.getItem(reviewsStorageKey(userId)) || '{}')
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

export function useReviews(userId) {
  const owner = userId ?? GUEST
  const [loaded, setLoaded] = useState(() => ({
    owner,
    reviews: loadReviews(owner)
  }))

  useEffect(() => {
    setLoaded({
      owner,
      reviews: loadReviews(owner)
    })
  }, [owner])

  const saveReview = useCallback(
    (movieId, { rating, review }) => {
      const entry = {
        rating: Number(rating),
        review: String(review ?? '').trim()
      }

      if (!isValidReview(entry)) return false

      const next = {
        ...loadReviews(owner),
        [String(movieId)]: entry
      }

      if (!storeReviews(owner, next)) return false

      setLoaded({ owner, reviews: next })
      return true
    },
    [owner]
  )

  return [loaded.owner === owner ? loaded.reviews : {}, saveReview]
}