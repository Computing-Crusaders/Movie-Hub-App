// AI-assisted - see AI-USAGE.md #1
import { createHash, randomBytes } from 'node:crypto'

export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

// The browser gets the random token; the database only ever sees this hash.
export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

export function createSession(db, userId, now) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = now + SESSION_TTL_MS

  // Housekeeping: drop any sessions that have already expired.
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now)

  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)'
  ).run(hashToken(token), userId, expiresAt)

  return { token, expiresAt }
}
