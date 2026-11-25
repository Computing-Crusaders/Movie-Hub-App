import { useCallback, useState } from 'react'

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

export function usePreferences(userId) {
  const [state, setState] = useState(() => ({
    userId,
    preferences: readPreferences(userId),
  }))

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
        // Ignore storage errors.
      }

      setState({ userId, preferences })
    },
    [userId]
  )

  return [current.preferences, savePreferences]
}
