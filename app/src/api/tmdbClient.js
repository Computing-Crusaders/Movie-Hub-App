// AI-assisted - see AI-USAGE.md #2
// Low-level TMDB v3 client. Knows how to authenticate, build URLs and turn failures into
// clear errors. It returns raw TMDB JSON; mapping to MovieHub's shape lives in tmdbMapper.js.

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

export class TmdbError extends Error {
  constructor(message, { status = null, code = 'tmdb_error' } = {}) {
    super(message)
    this.name = 'TmdbError'
    this.status = status
    this.code = code
  }
}

export const MISSING_KEY_MESSAGE =
  'TMDB API key is missing. Copy app/.env.example to app/.env.local, put your TMDB key in ' +
  'VITE_TMDB_API_KEY, then restart "npm run dev". See the README ("TMDB setup").'

const PLACEHOLDER_PATTERN = /^your_tmdb/i

// Returns the trimmed key from the Vite env, or '' when it is missing or still the placeholder.
export function getTmdbKey(env = import.meta.env) {
  const raw = env && typeof env.VITE_TMDB_API_KEY === 'string' ? env.VITE_TMDB_API_KEY.trim() : ''
  if (!raw || PLACEHOLDER_PATTERN.test(raw)) return ''
  return raw
}

// TMDB "API Read Access Token"s are JWTs (start with "eyJ") and go in a Bearer header.
// The shorter "API Key" goes in the api_key query string.
export function isBearerToken(key) {
  return key.startsWith('eyJ')
}

export function buildTmdbUrl(path, params = {}, key = '') {
  const url = new URL(`${TMDB_BASE_URL}${path}`)
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(name, String(value))
    }
  }
  if (key && !isBearerToken(key)) url.searchParams.set('api_key', key)
  return url.toString()
}

export async function tmdbRequest(path, { params, signal, key = getTmdbKey() } = {}) {
  if (!key) throw new TmdbError(MISSING_KEY_MESSAGE, { code: 'missing_key' })

  const headers = { Accept: 'application/json' }
  if (isBearerToken(key)) headers.Authorization = `Bearer ${key}`

  let response
  try {
    response = await fetch(buildTmdbUrl(path, params, key), { headers, signal })
  } catch (error) {
    // Cancelled requests must stay AbortErrors so callers can ignore them quietly.
    if (error && error.name === 'AbortError') throw error
    throw new TmdbError('Could not reach TMDB. Check your internet connection and try again.', {
      code: 'network',
    })
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new TmdbError(
        'TMDB rejected the API key. Check VITE_TMDB_API_KEY in app/.env.local and restart the dev server.',
        { status: 401, code: 'bad_key' },
      )
    }
    if (response.status === 404) {
      throw new TmdbError('TMDB could not find that.', { status: 404, code: 'not_found' })
    }
    if (response.status === 429) {
      throw new TmdbError('TMDB is rate limiting requests. Wait a moment and try again.', {
        status: 429,
        code: 'rate_limited',
      })
    }
    throw new TmdbError(`TMDB request failed (${response.status}).`, { status: response.status })
  }

  try {
    return await response.json()
  } catch {
    throw new TmdbError('TMDB returned an unreadable response.', { status: response.status })
  }
}
