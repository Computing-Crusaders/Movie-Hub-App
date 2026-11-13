// AI-assisted - see AI-USAGE.md #1
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { usePreferences } from '../hooks/usePreferences'
import CreateAccountForm from './CreateAccountForm'
import LoginForm from './LoginForm'
import PreferencesForm from './PreferencesForm'
import './AuthPanel.css'

function AuthPanel() {
  const { user, loading, login, register, logout } = useAuth()
  const [, savePreferences] = usePreferences(user?.id)

  const [mode, setMode] = useState('login')
  const [showPreferences, setShowPreferences] = useState(false)
  const [message, setMessage] = useState('')

  function changeMode(newMode) {
    setMode(newMode)
    setMessage('')
  }

  async function handleLogin(username, password) {
    setMessage('')
    await login(username, password)
    // Returning users go straight into the normal logged-in state.
    setShowPreferences(false)
    setMessage('Logged in successfully.')
  }

  async function handleRegister(username, password) {
    setMessage('')
    await register(username, password)
    // Only show onboarding immediately after creating an account.
    setShowPreferences(true)
    setMessage('')
  }

  function handleSavePreferences(preferences) {
    savePreferences(preferences)
    setShowPreferences(false)
    setMessage('Preferences saved successfully.')
  }

  async function handleLogout() {
    await logout()
    setShowPreferences(false)
    setMessage('You have been logged out.')
  }

  if (loading) {
    return (
      <div className="auth-panel">
        <p className="auth-message" aria-live="polite">
          Checking your session...
        </p>
      </div>
    )
  }

  if (user && showPreferences) {
    return <PreferencesForm username={user.username} onSave={handleSavePreferences} />
  }

  if (user) {
    return (
      <div className="auth-panel">
        <div className="logged-in-user">
          <span>
            Logged in as <strong>{user.username}</strong>
          </span>

          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>

        {message && (
          <p className="auth-message" aria-live="polite">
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

      {mode === 'create' ? (
        <CreateAccountForm onSubmit={handleRegister} />
      ) : (
        <LoginForm onSubmit={handleLogin} />
      )}

      {message && (
        <p className="auth-message" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  )
}

export default AuthPanel
