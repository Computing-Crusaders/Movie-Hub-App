import { useState } from 'react'
import PreferencesForm from './PreferencesForm'
import './AuthPanel.css'

function AuthPanel() {
  // Mock front-end authentication for M2 only.
  // User accounts and preferences are stored in browser localStorage.
  const [users, setUsers] = useState(() => {
    const storedUsers = localStorage.getItem('movieHubUsers')
    return storedUsers ? JSON.parse(storedUsers) : []
  })

  const [currentUser, setCurrentUser] = useState(null)
  const [showPreferences, setShowPreferences] = useState(false)

  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')

  function saveUsers(updatedUsers) {
    setUsers(updatedUsers)

    localStorage.setItem(
      'movieHubUsers',
      JSON.stringify(updatedUsers)
    )
  }

  function resetForm() {
    setUsername('')
    setPassword('')
    setConfirmPassword('')
  }

  function changeMode(newMode) {
    setMode(newMode)
    setMessage('')
    resetForm()
  }

  function handleSubmit(event) {
    event.preventDefault()

    const cleanUsername = username.trim()

    if (!cleanUsername || !password) {
      setMessage('Please enter a username and password.')
      return
    }

    if (mode === 'create') {
      if (!confirmPassword) {
        setMessage('Please confirm your password.')
        return
      }

      if (password !== confirmPassword) {
        setMessage('Passwords do not match.')
        return
      }

      const usernameTaken = users.some(
        (user) =>
          user.username.toLowerCase() ===
          cleanUsername.toLowerCase()
      )

      if (usernameTaken) {
        setMessage('That username already exists.')
        return
      }

      const newUser = {
        username: cleanUsername,
        password,
        preferences: null,
      }

      const updatedUsers = [...users, newUser]

      saveUsers(updatedUsers)

      setCurrentUser(cleanUsername)

      // Only show onboarding immediately after creating an account.
      setShowPreferences(true)

      setMessage('')
      resetForm()
      return
    }

    const matchingUser = users.find(
      (user) =>
        user.username.toLowerCase() ===
          cleanUsername.toLowerCase() &&
        user.password === password
    )

    if (!matchingUser) {
      setMessage('Invalid username or password.')
      return
    }

    setCurrentUser(matchingUser.username)

    // Returning users go straight into the normal logged-in state.
    setShowPreferences(false)

    setMessage('Logged in successfully.')
    resetForm()
  }

  function handleSavePreferences(preferences) {
    const updatedUsers = users.map((user) =>
      user.username === currentUser
        ? {
            ...user,
            preferences,
          }
        : user
    )

    saveUsers(updatedUsers)

    setShowPreferences(false)
    setMessage('Preferences saved successfully.')
  }

  function handleLogout() {
    setCurrentUser(null)
    setShowPreferences(false)
    setMessage('You have been logged out.')
  }

  if (currentUser && showPreferences) {
    return (
      <PreferencesForm
        username={currentUser}
        onSave={handleSavePreferences}
      />
    )
  }

  if (currentUser) {
    return (
      <div className="auth-panel">
        <div className="logged-in-user">
          <span>
            Logged in as <strong>{currentUser}</strong>
          </span>

          <button
            type="button"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>

        {message && (
          <p
            className="auth-message"
            aria-live="polite"
          >
            {message}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="auth-panel">
      <div className="auth-tabs">
        <button
          type="button"
          onClick={() => changeMode('login')}
          aria-pressed={mode === 'login'}
        >
          Login
        </button>

        <button
          type="button"
          onClick={() => changeMode('create')}
          aria-pressed={mode === 'create'}
        >
          Create User
        </button>
      </div>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >
        <label htmlFor="auth-username">
          Username
        </label>

        <input
          id="auth-username"
          type="text"
          value={username}
          onChange={(event) =>
            setUsername(event.target.value)
          }
          autoComplete="username"
        />

        <label htmlFor="auth-password">
          Password
        </label>

        <input
          id="auth-password"
          type="password"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          autoComplete={
            mode === 'create'
              ? 'new-password'
              : 'current-password'
          }
        />

        {mode === 'create' && (
          <>
            <label htmlFor="auth-confirm-password">
              Confirm Password
            </label>

            <input
              id="auth-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              autoComplete="new-password"
            />
          </>
        )}

        <button
          className="auth-submit"
          type="submit"
        >
          {mode === 'create'
            ? 'Create Account'
            : 'Login'}
        </button>
      </form>

      {message && (
        <p
          className="auth-message"
          aria-live="polite"
        >
          {message}
        </p>
      )}
    </div>
  )
}

export default AuthPanel