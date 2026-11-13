// AI-assisted - see AI-USAGE.md #1
import { Router } from 'express'
import { hashPassword, verifyPassword } from '../password.js'
import { createSession } from '../sessions.js'

const USERNAME_MIN = 3
const USERNAME_MAX = 30
const PASSWORD_MIN = 8
const PASSWORD_MAX = 128

// Used so a login for an unknown username takes about as long as a real one.
const dummyHashPromise = hashPassword('not-a-real-password')

export function authRoutes(db, requireAuth, now) {
  const router = Router()

  const findByUsername = db.prepare(
    'SELECT id, username, password_hash FROM users WHERE username = ?'
  )

  router.post('/register', async (req, res) => {
    const { username, password } = req.body ?? {}

    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Username and password are required.' })
    }

    const cleanUsername = username.trim()

    if (cleanUsername.length < USERNAME_MIN || cleanUsername.length > USERNAME_MAX) {
      return res.status(400).json({
        error: `Username must be ${USERNAME_MIN}-${USERNAME_MAX} characters.`,
      })
    }

    if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
      return res.status(400).json({
        error: `Password must be ${PASSWORD_MIN}-${PASSWORD_MAX} characters.`,
      })
    }

    if (findByUsername.get(cleanUsername)) {
      return res.status(409).json({ error: 'That username already exists.' })
    }

    const passwordHash = await hashPassword(password)

    let userId
    try {
      const result = db
        .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
        .run(cleanUsername, passwordHash)
      userId = Number(result.lastInsertRowid)
    } catch {
      // Two requests raced for the same username; the UNIQUE constraint caught it.
      return res.status(409).json({ error: 'That username already exists.' })
    }

    const { token, expiresAt } = createSession(db, userId, now())

    res.status(201).json({
      user: { id: userId, username: cleanUsername },
      token,
      expiresAt,
    })
  })

  router.post('/login', async (req, res) => {
    const { username, password } = req.body ?? {}

    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Username and password are required.' })
    }

    const user = findByUsername.get(username.trim())
    const passwordOk = await verifyPassword(
      password,
      user ? user.password_hash : await dummyHashPromise
    )

    if (!user || !passwordOk) {
      return res.status(401).json({ error: 'Invalid username or password.' })
    }

    const { token, expiresAt } = createSession(db, user.id, now())

    res.json({
      user: { id: user.id, username: user.username },
      token,
      expiresAt,
    })
  })

  router.get('/me', requireAuth, (req, res) => {
    res.json({ user: req.user })
  })

  router.post('/logout', requireAuth, (req, res) => {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(req.tokenHash)
    res.status(204).end()
  })

  return router
}
