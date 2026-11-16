// AI-assisted - see AI-USAGE.md #1

// The only thing the browser keeps for logins is a random session token.
// Passwords are never stored anywhere in the browser.
const TOKEN_KEY = 'moviehub-session-token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // Storage can be blocked (private mode); the user just won't stay logged in.
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Nothing to clear.
  }
}

const SERVER_UNREACHABLE = 'Could not reach the server. Is it running?'

// Every failed request throws one of these, with the server's message when it has one.
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// Calls the backend. In development Vite proxies /api to http://localhost:3001.
// Returns the parsed JSON body, or null for 204 No Content.
export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  const headers = {}

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(SERVER_UNREACHABLE, 0)
  }

  if (response.status === 204) {
    return null
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    // The body was empty or not JSON; fall through to the status check.
  }

  // When the backend is down, the Vite dev proxy answers with a 502 instead of
  // failing the request, so gateway errors also mean "server unreachable".
  if ([502, 503, 504].includes(response.status)) {
    throw new ApiError(SERVER_UNREACHABLE, response.status)
  }

  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (${response.status}).`, response.status)
  }

  return data
}
