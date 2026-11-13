// AI-assisted - see AI-USAGE.md #1
import { hashToken } from '../sessions.js'

// Reads "Authorization: Bearer <token>", finds a non-expired session, and sets
// req.user and req.tokenHash. Otherwise responds with 401.
export function requireAuth(db, now) {
  const findSession = db.prepare(`
    SELECT users.id AS id, users.username AS username, sessions.token_hash AS tokenHash
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `)

  return (req, res, next) => {
    const header = req.get('Authorization') || ''
    const [scheme, token] = header.split(' ')

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Authentication required.' })
    }

    const row = findSession.get(hashToken(token), now())

    if (!row) {
      return res.status(401).json({ error: 'Session is invalid or has expired.' })
    }

    req.user = { id: row.id, username: row.username }
    req.tokenHash = row.tokenHash
    next()
  }
}
