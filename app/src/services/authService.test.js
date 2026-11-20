// AI-assisted - see AI-USAGE.md #1
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getToken, setToken } from '../api/client.js'
import {
  fetchCurrentUser,
  login,
  logout,
  register,
  removeLegacyAccounts,
} from './authService.js'

function mockFetch(status, body) {
  const response =
    status === 204
      ? new Response(null, { status })
      : new Response(JSON.stringify(body), {
          status,
          headers: { 'Content-Type': 'application/json' },
        })
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('register and login', () => {
  it('register keeps only the session token, never the password', async () => {
    mockFetch(201, { user: { id: 1, username: 'alice' }, token: 'tok-1', expiresAt: 1 })

    const user = await register('alice', 'super-secret-pw')

    expect(user).toEqual({ id: 1, username: 'alice' })
    expect(getToken()).toBe('tok-1')

    const everythingStored = JSON.stringify({ ...localStorage })
    expect(everythingStored).not.toContain('super-secret-pw')
  })

  it('login keeps only the session token, never the password', async () => {
    mockFetch(200, { user: { id: 2, username: 'bob' }, token: 'tok-2', expiresAt: 1 })

    await login('bob', 'another-secret-pw')

    expect(getToken()).toBe('tok-2')
    expect(JSON.stringify({ ...localStorage })).not.toContain('another-secret-pw')
  })

  it('does not save a token when login fails', async () => {
    mockFetch(401, { error: 'Invalid username or password.' })

    await expect(login('bob', 'wrong-password')).rejects.toThrow('Invalid username or password.')
    expect(getToken()).toBeNull()
  })
})

describe('fetchCurrentUser', () => {
  it('returns null when there is no token (the server answers 401)', async () => {
    const fetchMock = mockFetch(401, { error: 'Authentication required.' })

    expect(await fetchCurrentUser()).toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('reports the server as unavailable when a static host answers with HTML', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('<!doctype html><html></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        })
      )
    )

    await expect(fetchCurrentUser()).rejects.toMatchObject({ unavailable: true })
  })

  it('returns the user for a valid token', async () => {
    setToken('tok')
    mockFetch(200, { user: { id: 1, username: 'alice' } })

    expect(await fetchCurrentUser()).toEqual({ id: 1, username: 'alice' })
  })

  it('forgets an expired or invalid token (401)', async () => {
    setToken('old-token')
    mockFetch(401, { error: 'Session is invalid or has expired.' })

    expect(await fetchCurrentUser()).toBeNull()
    expect(getToken()).toBeNull()
  })

  it('keeps the token when the server cannot be reached', async () => {
    setToken('tok')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(fetchCurrentUser()).rejects.toThrow(/could not reach the server/i)
    expect(getToken()).toBe('tok')
  })
})

describe('fetchCurrentUser with the backend down', () => {
  it('keeps the token when the dev proxy answers 502', async () => {
    setToken('tok')
    mockFetch(502, {})

    await expect(fetchCurrentUser()).rejects.toThrow(/could not reach the server/i)
    expect(getToken()).toBe('tok')
  })
})

describe('logout', () => {
  it('tells the server and clears the token', async () => {
    setToken('tok')
    const fetchMock = mockFetch(204)

    await logout()

    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/logout')
    expect(getToken()).toBeNull()
  })

  it('clears the token even if the server cannot be reached', async () => {
    setToken('tok')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await logout()

    expect(getToken()).toBeNull()
  })
})

describe('removeLegacyAccounts', () => {
  it('deletes the old M2 plaintext-password accounts', () => {
    localStorage.setItem('movieHubUsers', JSON.stringify([{ username: 'old', password: 'plain' }]))
    localStorage.setItem('moviehub-review-1', '{"rating":"5"}')

    removeLegacyAccounts()

    expect(localStorage.getItem('movieHubUsers')).toBeNull()
    // Other keys, such as another teammate's review data, are left alone.
    expect(localStorage.getItem('moviehub-review-1')).not.toBeNull()
  })
})
