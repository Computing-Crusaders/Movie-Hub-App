// AI-assisted - see AI-USAGE.md #2
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  MISSING_KEY_MESSAGE,
  TmdbError,
  buildTmdbUrl,
  getTmdbKey,
  isBearerToken,
  tmdbRequest,
} from './tmdbClient.js'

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

describe('getTmdbKey', () => {
  it('returns the trimmed key', () => {
    expect(getTmdbKey({ VITE_TMDB_API_KEY: '  abc123  ' })).toBe('abc123')
  })

  it('returns an empty string when missing, blank or still the placeholder', () => {
    expect(getTmdbKey({})).toBe('')
    expect(getTmdbKey({ VITE_TMDB_API_KEY: '   ' })).toBe('')
    expect(getTmdbKey({ VITE_TMDB_API_KEY: 'your_tmdb_api_key_or_read_access_token_here' })).toBe('')
  })
})

describe('key style detection and URLs', () => {
  it('treats eyJ... tokens as bearer tokens and short keys as api_key', () => {
    expect(isBearerToken('eyJhbGciOi.abc.def')).toBe(true)
    expect(isBearerToken('0123456789abcdef')).toBe(false)
  })

  it('adds api_key only for short keys and skips empty params', () => {
    const url = new URL(buildTmdbUrl('/movie/popular', { page: 2, query: '' }, 'k123'))
    expect(url.pathname).toBe('/3/movie/popular')
    expect(url.searchParams.get('page')).toBe('2')
    expect(url.searchParams.has('query')).toBe(false)
    expect(url.searchParams.get('api_key')).toBe('k123')

    const bearerUrl = new URL(buildTmdbUrl('/movie/popular', {}, 'eyJabc.def.ghi'))
    expect(bearerUrl.searchParams.has('api_key')).toBe(false)
  })
})

describe('tmdbRequest', () => {
  it('throws a clear missing_key error without calling fetch', async () => {
    const fetchMock = mockFetch(jsonResponse(200, {}))
    await expect(tmdbRequest('/movie/popular', { key: '' })).rejects.toMatchObject({
      name: 'TmdbError',
      code: 'missing_key',
      message: MISSING_KEY_MESSAGE,
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends api_key in the query for a short key and returns JSON', async () => {
    const fetchMock = mockFetch(jsonResponse(200, { results: [] }))
    const data = await tmdbRequest('/movie/popular', { key: 'k123' })
    expect(data).toEqual({ results: [] })
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toContain('api_key=k123')
    expect(options.headers.Authorization).toBeUndefined()
  })

  it('sends a Bearer header for a read access token and passes the abort signal', async () => {
    const fetchMock = mockFetch(jsonResponse(200, {}))
    const controller = new AbortController()
    await tmdbRequest('/movie/1', { key: 'eyJabc.def.ghi', signal: controller.signal })
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).not.toContain('api_key')
    expect(options.headers.Authorization).toBe('Bearer eyJabc.def.ghi')
    expect(options.signal).toBe(controller.signal)
  })

  it.each([
    [401, 'bad_key'],
    [404, 'not_found'],
    [429, 'rate_limited'],
  ])('maps HTTP %i to code %s', async (status, code) => {
    mockFetch(jsonResponse(status, { status_message: 'x' }))
    await expect(tmdbRequest('/movie/1', { key: 'k' })).rejects.toMatchObject({ status, code })
  })

  it('reports other statuses generically', async () => {
    mockFetch(jsonResponse(500, {}))
    await expect(tmdbRequest('/movie/1', { key: 'k' })).rejects.toThrow('TMDB request failed (500).')
  })

  it('turns network failures into a friendly error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(tmdbRequest('/movie/1', { key: 'k' })).rejects.toMatchObject({ code: 'network' })
  })

  it('lets AbortError through unchanged so callers can ignore it', async () => {
    const abortError = new DOMException('aborted', 'AbortError')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError))
    const error = await tmdbRequest('/movie/1', { key: 'k' }).catch((e) => e)
    expect(error).toBe(abortError)
    expect(error).not.toBeInstanceOf(TmdbError)
  })
})
