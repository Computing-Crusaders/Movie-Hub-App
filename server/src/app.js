// AI-assisted - see AI-USAGE.md #1
import express from 'express'
import { requireAuth } from './middleware/requireAuth.js'
import { authRoutes } from './routes/auth.js'
import { reviewRoutes } from './routes/reviews.js'

// Builds the Express app around a database. `now` is injectable so tests can
// move the clock forward to check session expiry.
export function createApp(db, { now = () => Date.now() } = {}) {
  const app = express()
  const auth = requireAuth(db, now)

  app.disable('x-powered-by')
  app.use(express.json({ limit: '10kb' }))

  app.use('/api/auth', authRoutes(db, auth, now))
  app.use('/api/movies/:movieId/reviews', reviewRoutes(db, auth))

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found.' })
  })

  // Bad JSON bodies and anything unexpected end up here.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body must be valid JSON.' })
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large.' })
    }
    console.error(err)
    res.status(500).json({ error: 'Something went wrong.' })
  })

  return app
}
