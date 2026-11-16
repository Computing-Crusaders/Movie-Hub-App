// AI-assisted - see AI-USAGE.md #1
import { useState } from 'react'

// These limits match the server. The server checks them again.
const USERNAME_MIN = 3
const USERNAME_MAX = 30
const PASSWORD_MIN = 8
const PASSWORD_MAX = 128

// Create-account form. `onSubmit(username, password)` should return a promise
// that rejects with an Error (whose message is shown) when registration fails,
// for example "That username already exists."
function CreateAccountForm({ onSubmit }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    const cleanUsername = username.trim()

    if (!cleanUsername || !password) {
      setMessage('Please enter a username and password.')
      return
    }

    if (cleanUsername.length < USERNAME_MIN || cleanUsername.length > USERNAME_MAX) {
      setMessage(`Username must be ${USERNAME_MIN}-${USERNAME_MAX} characters.`)
      return
    }

    if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
      setMessage(`Password must be ${PASSWORD_MIN}-${PASSWORD_MAX} characters.`)
      return
    }

    if (!confirmPassword) {
      setMessage('Please confirm your password.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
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
          autoComplete="new-password"
        />

        <label htmlFor="auth-confirm-password">Confirm Password</label>

        <input
          id="auth-confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
        />

        <button className="auth-submit" type="submit" disabled={submitting}>
          Create Account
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

export default CreateAccountForm
