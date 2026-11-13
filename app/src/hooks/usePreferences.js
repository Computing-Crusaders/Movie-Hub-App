// AI-assisted - see AI-USAGE.md #1
import { useCallback, useState } from 'react'

// Preferences stay in this browser, one entry per user ID. They never contain
// a password. Pass null/undefined when nobody is logged in.
function storageKey(userId) {
  return `moviehub-preferences:${userId}`
}

function readPreferences(userId) {
  if (!userId) return null

  try {
    const saved = localStorage.getItem(storageKey(userId))
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

// Returns [preferences, savePreferences]. `preferences` is null until saved.
export function usePreferences(userId) {
  const [state, setState] = useState(() => ({
    userId,
    preferences: readPreferences(userId),
  }))

  // If a different user logs in, load that user's preferences.
  let current = state
  if (state.userId !== userId) {
    current = { userId, preferences: readPreferences(userId) }
    setState(current)
  }

  const savePreferences = useCallback(
    (preferences) => {
      if (!userId) return

      try {
        localStorage.setItem(storageKey(userId), JSON.stringify(preferences))
      } catch {
        // Storage blocked; keep the preferences in memory for this visit.
      }

      setState({ userId, preferences })
    },
    [userId]
  )

  return [current.preferences, savePreferences]
}
