// AI-assisted - see AI-USAGE.md #1
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { usePreferences } from '../hooks/usePreferences'
import CreateAccountForm from './CreateAccountForm'
import LoginForm from './LoginForm'
import PreferencesForm from './PreferencesForm'
import './AuthPanel.css'

function AuthPanel() {
  const { user, loading, notice, announce, login, register } = useAuth()
  const [, savePreferences] = usePreferences(user?.id)

  const [mode, setMode] = useState('login')
  const [showPreferences, setShowPreferences] = useState(false)

  function changeMode(newMode) {
    setMode(newMode)
    announce('')
  }

  async function handleLogin(username, password) {
    await login(username, password)
    // Returning users go straight into the normal logged-in state.
    // ("Logged in successfully." is announced by the AuthProvider and fades away.)
    setShowPreferences(false)
  }

  async function handleRegister(username, password) {
    await register(username, password)
    // Only show onboarding immediately after creating an account.
    setShowPreferences(true)
  }

  function handleSavePreferences(preferences) {
    savePreferences(preferences)
    setShowPreferences(false)
    announce('Preferences saved successfully.')
  }

  // One live region for status notes; the note itself disappears after a few seconds.
  const noticeRegion = (
    <div className="auth-notice" role="status">
      {notice && <p className="auth-message">{notice}</p>}
    </div>
  )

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

  // Logged in: the username and "Log out" live in the navbar (UserMenu), so only the
  // temporary note shows here.
  if (user) {
    return <div className="auth-panel auth-panel-notice">{noticeRegion}</div>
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

      {noticeRegion}
    </div>
  )
}

export default AuthPanel
