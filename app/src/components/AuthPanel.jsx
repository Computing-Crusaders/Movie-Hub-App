// AI-assisted - see AI-USAGE.md #1
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { usePreferences } from '../hooks/usePreferences'
import CreateAccountForm from './CreateAccountForm'
import LoginForm from './LoginForm'
import PreferencesForm from './PreferencesForm'
import './AuthPanel.css'

// AI-assisted - see AI-USAGE.md #9
// `initialMode` picks the first tab ('login' or 'create'). `onFinished` runs after a successful
// login or after onboarding is saved (the login page uses it to go back to the movies).
// `showNotice` is false on the login page, where the navbar already shows the notice.
function AuthPanel({ initialMode = 'login', onFinished, showNotice = true }) {
  const { user, loading, serverAvailable, retryServerCheck, notice, announce, login, register } =
    useAuth()
  const [, savePreferences] = usePreferences(user?.id)

  const [mode, setMode] = useState(initialMode === 'create' ? 'create' : 'login')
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
    onFinished?.()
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
    onFinished?.()
  }

  // AI-assisted - see AI-USAGE.md #11
  // Skipping saves nothing; the user just carries on as a normal logged-in user.
  function handleSkipPreferences() {
    setShowPreferences(false)
    announce('Welcome to MovieHub!')
    onFinished?.()
  }

  // One live region for status notes; the note itself disappears after a few seconds.
  const noticeRegion = showNotice ? (
    <div className="auth-notice" role="status">
      {notice && <p className="auth-message">{notice}</p>}
    </div>
  ) : null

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
    return (
      <PreferencesForm
        username={user.username}
        onSave={handleSavePreferences}
        onSkip={handleSkipPreferences}
      />
    )
  }

  // Logged in: the username and "Log out" live in the navbar (UserMenu), so only the
  // temporary note shows here.
  if (user) {
    return <div className="auth-panel auth-panel-notice">{noticeRegion}</div>
  }

  // No MovieHub server (for example the static deployed site): explain instead of showing
  // forms that cannot work. Browsing, search and the watchlist do not need the server.
  if (!serverAvailable) {
    return (
      <div className="auth-panel auth-unavailable" role="status">
        <p>
          Accounts are unavailable right now because the MovieHub server can't be reached.
          You can still browse, search and use your watchlist.
        </p>
        <button type="button" onClick={retryServerCheck}>
          Try again
        </button>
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

      {noticeRegion}
    </div>
  )
}

export default AuthPanel
