// AI-assisted - see AI-USAGE.md #1
import { Router } from 'express'

const TEXT_MAX = 500

// Movie IDs are TMDB IDs: positive whole numbers.
function parseMovieId(value) {
  if (!/^\d+$/.test(value)) return null
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function toReview(row) {
  return {
    movieId: row.movie_id,
    username: row.username,
    rating: row.rating,
    text: row.text,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// Mounted at /api/movies/:movieId/reviews
export function reviewRoutes(db, requireAuth) {
  const router = Router({ mergeParams: true })

  // Anyone can read reviews. No login needed.
  router.get('/', (req, res) => {
    const movieId = parseMovieId(req.params.movieId)
    if (movieId === null) {
      return res.status(400).json({ error: 'Invalid movie ID.' })
    }

    const rows = db
      .prepare(
        `SELECT reviews.*, users.username AS username
         FROM reviews JOIN users ON users.id = reviews.user_id
         WHERE reviews.movie_id = ?
         ORDER BY reviews.updated_at DESC, reviews.id DESC`
      )
      .all(movieId)

    res.json({ reviews: rows.map(toReview) })
  })

  // Create or update the logged-in user's own review. The user comes from the
  // session token, never from the request body or URL, so nobody can write
  // someone else's review.
  router.put('/me', requireAuth, (req, res) => {
    const movieId = parseMovieId(req.params.movieId)
    if (movieId === null) {
      return res.status(400).json({ error: 'Invalid movie ID.' })
    }

    const { rating, text = '' } = req.body ?? {}

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be a whole number from 1 to 5.' })
    }

    if (typeof text !== 'string' || text.trim().length > TEXT_MAX) {
      return res.status(400).json({
        error: `Review text must be ${TEXT_MAX} characters or fewer.`,
      })
    }

    db.prepare(
      `INSERT INTO reviews (movie_id, user_id, rating, text)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (movie_id, user_id) DO UPDATE SET
         rating = excluded.rating,
         text = excluded.text,
         updated_at = CURRENT_TIMESTAMP`
    ).run(movieId, req.user.id, rating, text.trim())

    const row = db
      .prepare(
        `SELECT reviews.*, users.username AS username
         FROM reviews JOIN users ON users.id = reviews.user_id
         WHERE reviews.movie_id = ? AND reviews.user_id = ?`
      )
      .get(movieId, req.user.id)

    res.json({ review: toReview(row) })
  })

  // Delete only the logged-in user's own review.
  router.delete('/me', requireAuth, (req, res) => {
    const movieId = parseMovieId(req.params.movieId)
    if (movieId === null) {
      return res.status(400).json({ error: 'Invalid movie ID.' })
    }

    const result = db
      .prepare('DELETE FROM reviews WHERE movie_id = ? AND user_id = ?')
      .run(movieId, req.user.id)

    if (result.changes === 0) {
      return res.status(404).json({ error: 'You have no review for this movie.' })
    }

    res.status(204).end()
  })

  return router
}
