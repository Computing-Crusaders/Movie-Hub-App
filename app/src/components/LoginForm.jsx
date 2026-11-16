// AI-assisted - see AI-USAGE.md #1
import { useState } from 'react'

// Login form. `onSubmit(username, password)` should return a promise that
// rejects with an Error (whose message is shown) when the login fails.
function LoginForm({ onSubmit }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    const cleanUsername = username.trim()

    if (!cleanUsername || !password) {
      setMessage('Please enter a username and password.')
      return
    }

    setSubmitting(true)
    setMessage('')

    try {
      await onSubmit(cleanUsername, password)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="auth-username">Username</label>

        <input
          id="auth-username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
        />

        <label htmlFor="auth-password">Password</label>

        <input
          id="auth-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
        />

        <button className="auth-submit" type="submit" disabled={submitting}>
          Login
        </button>
      </form>

      {message && (
        <p className="auth-message" aria-live="polite">
          {message}
        </p>
      )}
    </>
  )
}

export default LoginForm
