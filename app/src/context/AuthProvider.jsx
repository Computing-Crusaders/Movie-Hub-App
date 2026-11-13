// AI-assisted - see AI-USAGE.md #1
import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authService from '../services/authService.js'
import { AuthContext } from './authContext.js'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // True until we have checked whether a saved session token is still valid.
  const [loading, setLoading] = useState(true)

  // On first load: clear old M2 data, then restore the user from the saved token.
  useEffect(() => {
    let cancelled = false

    authService.removeLegacyAccounts()

    authService
      .fetchCurrentUser()
      .then((restoredUser) => {
        if (!cancelled) setUser(restoredUser)
      })
      .catch(() => {
        // Server unreachable: stay logged out for now, keep the token for next time.
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // register and login throw an ApiError on failure so the forms can show the message.
  const register = useCallback(async (username, password) => {
    const newUser = await authService.register(username, password)
    setUser(newUser)
    return newUser
  }, [])

  const login = useCallback(async (username, password) => {
    const loggedInUser = await authService.login(username, password)
    setUser(loggedInUser)
    return loggedInUser
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, register, login, logout }),
    [user, loading, register, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
