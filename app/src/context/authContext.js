// AI-assisted - see AI-USAGE.md #1
import { createContext } from 'react'

// Holds { user, loading, notice, announce, register, login, logout }. Provided by AuthProvider
// and read through the useAuth hook.
export const AuthContext = createContext(null)
