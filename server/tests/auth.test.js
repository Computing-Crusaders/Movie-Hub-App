// AI-assisted - see AI-USAGE.md #1
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { SESSION_TTL_MS } from '../src/sessions.js'
import { bearer, createTestContext, registerUser } from './helpers.js'

describe('registration', () => {
  it('creates an account and returns a user plus a session token', async () => {
    const { app } = createTestContext()
    const res = await registerUser(app, 'alice')

    expect(res.status).toBe(201)
    expect(res.body.user.username).toBe('alice')
    expect(typeof res.body.token).toBe('string')
    expect(res.body.token.length).toBeGreaterThan(20)
    expect(res.body.expiresAt).toBeGreaterThan(Date.now())
  })

  it('rejects a duplicate username, ignoring case', async () => {
    const { app } = createTestContext()
    await registerUser(app, 'alice')
    const res = await registerUser(app, 'ALICE')

    expect(res.status).toBe(409)
  })

  it('enforces username length 3-30', async () => {
    const { app } = createTestContext()

    expect((await registerUser(app, 'ab')).status).toBe(400)
    expect((await registerUser(app, 'a'.repeat(31))).status).toBe(400)
    expect((await registerUser(app, 'abc')).status).toBe(201)
    expect((await registerUser(app, 'b'.repeat(30))).status).toBe(201)
  })

  it('enforces password length 8-128', async () => {
    const { app } = createTestContext()

    expect((await registerUser(app, 'user1', 'short')).status).toBe(400)
    expect((await registerUser(app, 'user2', 'x'.repeat(129))).status).toBe(400)
    expect((await registerUser(app, 'user3', 'x'.repeat(8))).status).toBe(201)
    expect((await registerUser(app, 'user4', 'x'.repeat(128))).status).toBe(201)
  })

  it('rejects missing or non-string fields and malformed JSON', async () => {
    const { app } = createTestContext()

    const missing = await request(app).post('/api/auth/register').send({ username: 'alice' })
    expect(missing.status).toBe(400)

    const wrongType = await request(app)
      .post('/api/auth/register')
      .send({ username: 'alice', password: 12345678 })
    expect(wrongType.status).toBe(400)

    const badJson = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{ not json')
    expect(badJson.status).toBe(400)
  })
})

describe('password safety', () => {
  it('never stores the plaintext password in the database', async () => {
    const { app, db } = createTestContext()
    const password = 'my-secret-password'
    await registerUser(app, 'alice', password)

    const row = db.prepare('SELECT * FROM users WHERE username = ?').get('alice')

    expect(row.password_hash).not.toContain(password)
    expect(JSON.stringify(row)).not.toContain(password)
    // Format is "<salt hex>:<hash hex>".
    expect(row.password_hash).toMatch(/^[0-9a-f]{32}:[0-9a-f]{128}$/)
  })

  it('salts hashes so the same password gives different hashes', async () => {
    const { app, db } = createTestContext()
    await registerUser(app, 'alice', 'same-password')
    await registerUser(app, 'bobby', 'same-password')

    const hashes = db.prepare('SELECT password_hash FROM users').all()
    expect(hashes[0].password_hash).not.toBe(hashes[1].password_hash)
  })

  it('never returns the password or hash in any response', async () => {
    const { app } = createTestContext()
    const password = 'my-secret-password'

    const register = await registerUser(app, 'alice', password)
    const login = await request(app).post('/api/auth/login').send({ username: 'alice', password })
    const me = await request(app).get('/api/auth/me').set(bearer(login.body.token))

    for (const res of [register, login, me]) {
      const body = JSON.stringify(res.body)
      expect(body).not.toContain(password)
      expect(body).not.toContain('password')
    }
  })

  it('stores only a hash of the session token, not the token itself', async () => {
    const { app, db } = createTestContext()
    const { body } = await registerUser(app, 'alice')

    const sessions = db.prepare('SELECT * FROM sessions').all()
    expect(sessions).toHaveLength(1)
    expect(JSON.stringify(sessions)).not.toContain(body.token)
    expect(sessions[0].token_hash).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe('login', () => {
  it('logs in with the right credentials', async () => {
    const { app } = createTestContext()
    await registerUser(app, 'alice', 'password123')

    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: 'password123' })

    expect(res.status).toBe(200)
    expect(res.body.user.username).toBe('alice')
    expect(typeof res.body.token).toBe('string')
  })

  it('treats the username case-insensitively', async () => {
    const { app } = createTestContext()
    await registerUser(app, 'Alice', 'password123')

    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: 'password123' })

    expect(res.status).toBe(200)
    expect(res.body.user.username).toBe('Alice')
  })

  it('gives the same error for a wrong password and an unknown user', async () => {
    const { app } = createTestContext()
    await registerUser(app, 'alice', 'password123')

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: 'wrong-password' })
    const unknownUser = await request(app)
      .post('/api/auth/login')
      .send({ username: 'nobody', password: 'password123' })

    expect(wrongPassword.status).toBe(401)
    expect(unknownUser.status).toBe(401)
    expect(wrongPassword.body.error).toBe(unknownUser.body.error)
  })

  it('rejects missing fields', async () => {
    const { app } = createTestContext()
    const res = await request(app).post('/api/auth/login').send({ username: 'alice' })
    expect(res.status).toBe(400)
  })
})

describe('session restore and logout', () => {
  it('restores the user from a valid token', async () => {
    const { app } = createTestContext()
    const { body } = await registerUser(app, 'alice')

    const res = await request(app).get('/api/auth/me').set(bearer(body.token))

    expect(res.status).toBe(200)
    expect(res.body.user).toEqual({ id: body.user.id, username: 'alice' })
  })

  it('rejects requests with no token or a made-up token', async () => {
    const { app } = createTestContext()

    expect((await request(app).get('/api/auth/me')).status).toBe(401)
    expect((await request(app).get('/api/auth/me').set(bearer('made-up-token'))).status).toBe(401)
  })

  it('logout ends the session', async () => {
    const { app } = createTestContext()
    const { body } = await registerUser(app, 'alice')

    const logout = await request(app).post('/api/auth/logout').set(bearer(body.token))
    expect(logout.status).toBe(204)

    const after = await request(app).get('/api/auth/me').set(bearer(body.token))
    expect(after.status).toBe(401)
  })

  it('logout only ends the current session, not other devices', async () => {
    const { app } = createTestContext()
    const first = await registerUser(app, 'alice', 'password123')
    const second = await request(app)
      .post('/api/auth/login')
      .send({ username: 'alice', password: 'password123' })

    await request(app).post('/api/auth/logout').set(bearer(first.body.token))

    expect((await request(app).get('/api/auth/me').set(bearer(second.body.token))).status).toBe(200)
  })

  it('sessions expire after 7 days', async () => {
    const { app, clock } = createTestContext()
    const { body } = await registerUser(app, 'alice')

    clock.time += SESSION_TTL_MS - 1000
    expect((await request(app).get('/api/auth/me').set(bearer(body.token))).status).toBe(200)

    clock.time += 2000
    expect((await request(app).get('/api/auth/me').set(bearer(body.token))).status).toBe(401)
  })
})
