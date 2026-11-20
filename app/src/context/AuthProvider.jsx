// AI-assisted - see AI-USAGE.md #1
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as authService from '../services/authService.js'
import { AuthContext } from './authContext.js'

// How long a short status note such as "Logged in successfully." stays on screen.
export const NOTICE_DURATION_MS = 4000

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // False when there is no reachable MovieHub server (for example on the static deployed site).
  const [serverAvailable, setServerAvailable] = useState(true)
  // Bumped by retryServerCheck() to run the page-load check again.
  const [checkAttempt, setCheckAttempt] = useState(0)
  // True until we have checked whether a saved session token is still valid.
  const [loading, setLoading] = useState(true)

  // A short status note that disappears by itself (login, logout, preferences saved).
  const [notice, setNotice] = useState('')
  const noticeTimer = useRef(null)

  // announce('text') shows a note for a few seconds; announce('') clears it right away.
  const announce = useCallback((text) => {
    clearTimeout(noticeTimer.current)
    setNotice(text)
    if (text) {
      noticeTimer.current = setTimeout(() => setNotice(''), NOTICE_DURATION_MS)
    }
  }, [])

  useEffect(() => () => clearTimeout(noticeTimer.current), [])

  // On first load: clear old M2 data, then restore the user from the saved token.
  useEffect(() => {
    let cancelled = false

    authService.removeLegacyAccounts()

    authService
      .fetchCurrentUser()
      .then((restoredUser) => {
        if (cancelled) return
        setUser(restoredUser)
        setServerAvailable(true)
      })
      .catch((error) => {
        // Server unreachable: stay logged out for now, keep the token for next time.
        if (!cancelled && error?.unavailable) setServerAvailable(false)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [checkAttempt])

  // Used by the "Try again" button when accounts are unavailable.
  const retryServerCheck = useCallback(() => {
    setLoading(true)
    setCheckAttempt((current) => current + 1)
  }, [])

  // register and login throw an ApiError on failure so the forms can show the message.
  const register = useCallback(async (username, password) => {
    announce('')
    const newUser = await authService.register(username, password)
    setUser(newUser)
    return newUser
  }, [announce])

  const login = useCallback(async (username, password) => {
    announce('')
    const loggedInUser = await authService.login(username, password)
    setUser(loggedInUser)
    announce('Logged in successfully.')
    return loggedInUser
  }, [announce])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
    announce('You have been logged out.')
  }, [announce])

  const value = useMemo(
    () => ({
      user,
      loading,
      serverAvailable,
      retryServerCheck,
      notice,
      announce,
      register,
      login,
      logout,
    }),
    [user, loading, serverAvailable, retryServerCheck, notice, announce, register, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
