// AI-assisted - see AI-USAGE.md #1
import { useContext } from 'react'
import { AuthContext } from '../context/authContext.js'

// Returns { user, loading, serverAvailable, retryServerCheck, notice, announce, register, login, logout }.
// `serverAvailable` is false when there is no reachable MovieHub server.
// `notice` is a short status message that clears itself; announce('text') sets one.
// `user` is null when logged out, or { id, username } when logged in.
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }

  return context
}
