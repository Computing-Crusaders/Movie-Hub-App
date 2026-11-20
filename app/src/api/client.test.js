// AI-assisted - see AI-USAGE.md #1
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiRequest, clearToken, getToken, setToken } from './client.js'

function mockFetch(response) {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('token storage', () => {
  it('saves, reads and clears the session token', () => {
    expect(getToken()).toBeNull()

    setToken('abc123')
    expect(getToken()).toBe('abc123')

    clearToken()
    expect(getToken()).toBeNull()
  })
})

describe('apiRequest', () => {
  it('calls the /api path and returns the parsed JSON', async () => {
    const fetchMock = mockFetch(jsonResponse(200, { reviews: [] }))

    const data = await apiRequest('/movies/603/reviews')

    expect(data).toEqual({ reviews: [] })
    expect(fetchMock.mock.calls[0][0]).toBe('/api/movies/603/reviews')
    expect(fetchMock.mock.calls[0][1].method).toBe('GET')
  })

  it('sends a JSON body with a Content-Type header', async () => {
    const fetchMock = mockFetch(jsonResponse(200, {}))

    await apiRequest('/auth/login', { method: 'POST', body: { username: 'a', password: 'b' } })

    const options = fetchMock.mock.calls[0][1]
    expect(options.method).toBe('POST')
    expect(options.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(options.body)).toEqual({ username: 'a', password: 'b' })
  })

  it('sends the saved token as a Bearer header', async () => {
    setToken('my-token')
    const fetchMock = mockFetch(jsonResponse(200, {}))

    await apiRequest('/auth/me')

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer my-token')
  })

  it('sends no Authorization header when there is no token', async () => {
    const fetchMock = mockFetch(jsonResponse(200, {}))

    await apiRequest('/auth/me')

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined()
  })

  it('returns null for 204 No Content', async () => {
    mockFetch(new Response(null, { status: 204 }))

    expect(await apiRequest('/auth/logout', { method: 'POST' })).toBeNull()
  })

  it('throws an ApiError with the server message and status', async () => {
    mockFetch(jsonResponse(409, { error: 'That username already exists.' }))

    const error = await apiRequest('/auth/register', { method: 'POST', body: {} }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('That username already exists.')
    expect(error.status).toBe(409)
  })

  it('uses a generic message when the error body is not JSON', async () => {
    mockFetch(new Response('Internal Server Error', { status: 500 }))

    const error = await apiRequest('/auth/me').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(500)
    expect(error.message).toBe('Request failed (500).')
  })

  it('treats a 502 from the dev proxy as "server unreachable"', async () => {
    mockFetch(new Response('', { status: 502 }))

    const error = await apiRequest('/auth/me').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(502)
    expect(error.message).toMatch(/could not reach the server/i)
  })

  it('throws a friendly ApiError when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    const error = await apiRequest('/auth/me').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(0)
    expect(error.message).toMatch(/could not reach the server/i)
  })

  it('marks unreachable and gateway errors as unavailable, but not normal API errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    expect(await apiRequest('/auth/me').catch((e) => e)).toMatchObject({ unavailable: true })

    mockFetch(new Response('', { status: 502 }))
    expect(await apiRequest('/auth/me').catch((e) => e)).toMatchObject({ unavailable: true })

    mockFetch(jsonResponse(401, { error: 'Authentication required.' }))
    expect(await apiRequest('/auth/me').catch((e) => e)).toMatchObject({ unavailable: false })
  })

  it('treats an HTML answer (a static host with no backend) as unavailable', async () => {
    mockFetch(
      new Response('<!doctype html><html></html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      })
    )

    const error = await apiRequest('/auth/me').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.unavailable).toBe(true)
    expect(error.message).toMatch(/could not reach the server/i)
  })

  it('lets an aborted request through unchanged', async () => {
    const abortError = new DOMException('Aborted', 'AbortError')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError))

    await expect(apiRequest('/auth/me')).rejects.toBe(abortError)
  })
})
