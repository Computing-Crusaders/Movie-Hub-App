// AI-assisted - see AI-USAGE.md #1
import { ApiError, apiRequest, clearToken, getToken, setToken } from '../api/client.js'

// Old M2 mock accounts (with plaintext passwords) lived under this key.
// We delete them rather than migrate them.
const LEGACY_ACCOUNTS_KEY = 'movieHubUsers'

export function removeLegacyAccounts() {
  try {
    localStorage.removeItem(LEGACY_ACCOUNTS_KEY)
  } catch {
    // Storage unavailable; nothing to remove.
  }
}

// Both functions send the password to the server once, over the request, and
// keep only the session token the server sends back.
export async function register(username, password) {
  const data = await apiRequest('/auth/register', {
    method: 'POST',
    body: { username, password },
  })
  setToken(data.token)
  return data.user
}

export async function login(username, password) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: { username, password },
  })
  setToken(data.token)
  return data.user
}

// Used on page load. Returns the logged-in user, or null if there is no valid
// session. A 401 means there is no token or it expired or was revoked, so we forget it.
// Other errors (such as the server being down) are thrown and the token is kept.
// The request is made even without a token, so the app learns whether a server exists.
export async function fetchCurrentUser() {
  try {
    const data = await apiRequest('/auth/me')
    return data.user
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearToken()
      return null
    }
    throw error
  }
}

// Always forgets the token locally, even if the server can't be reached.
export async function logout() {
  try {
    if (getToken()) {
      await apiRequest('/auth/logout', { method: 'POST' })
    }
  } catch {
    // The server session will simply expire on its own.
  } finally {
    clearToken()
  }
}
