// AI-assisted - see AI-USAGE.md #1
import { apiRequest } from '../api/client.js'

// Service functions for the shared reviews backend, keyed by TMDB movie ID.
// No UI uses these yet; the review UI belongs to another teammate.

// Public: anyone can read reviews. Returns an array of
// { movieId, username, rating, text, createdAt, updatedAt }.
export async function getReviews(movieId, { signal } = {}) {
  const data = await apiRequest(`/movies/${movieId}/reviews`, { signal })
  return data.reviews
}

// Requires login. Creates or updates the current user's own review.
export async function saveMyReview(movieId, { rating, text = '' }) {
  const data = await apiRequest(`/movies/${movieId}/reviews/me`, {
    method: 'PUT',
    body: { rating, text },
  })
  return data.review
}

// Requires login. Deletes the current user's own review.
export async function deleteMyReview(movieId) {
  await apiRequest(`/movies/${movieId}/reviews/me`, { method: 'DELETE' })
}
