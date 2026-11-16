// AI-assisted - see AI-USAGE.md #1
import request from 'supertest'
import { createApp } from '../src/app.js'
import { openDatabase } from '../src/db.js'

// Every test gets a fresh in-memory database and a clock it can move forward.
export function createTestContext() {
  const db = openDatabase(':memory:')
  const clock = { time: Date.now() }
  const app = createApp(db, { now: () => clock.time })
  return { db, app, clock }
}

export async function registerUser(app, username, password = 'password123') {
  const res = await request(app).post('/api/auth/register').send({ username, password })
  return res
}

export function bearer(token) {
  return { Authorization: `Bearer ${token}` }
}
