// AI-assisted - see AI-USAGE.md #1
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client.js'
import AuthProvider, { NOTICE_DURATION_MS } from '../context/AuthProvider'
import * as authService from '../services/authService.js'
import AuthPanel from './AuthPanel'
import UserMenu from './UserMenu'

// The network is replaced; the real AuthProvider, forms and hooks are used.
vi.mock('../services/authService.js')

// "Login" is both a tab and the form's submit button; this finds the submit one.
function loginSubmitButton() {
  return screen.getAllByRole('button', { name: 'Login' }).find((button) => button.type === 'submit')
}

function renderPanel() {
  return render(
    <AuthProvider>
      <UserMenu />
      <AuthPanel />
    </AuthProvider>
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  authService.fetchCurrentUser.mockResolvedValue(null)
  authService.logout.mockResolvedValue()
})

describe('AuthPanel', () => {
  it('shows the login form by default and switches to create account', async () => {
    renderPanel()

    expect(await screen.findByRole('button', { name: 'Login', pressed: true })).toBeInTheDocument()
    expect(screen.queryByLabelText('Confirm Password')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Create User' }))

    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument()
  })

  it('removes old M2 accounts on load', async () => {
    renderPanel()
    await screen.findByRole('button', { name: 'Create User' })

    expect(authService.removeLegacyAccounts).toHaveBeenCalled()
  })

  it('restores a logged-in user after a refresh', async () => {
    authService.fetchCurrentUser.mockResolvedValue({ id: 7, username: 'alice' })

    renderPanel()

    expect(await screen.findByText('alice')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument()
  })

  it('logs in and shows the success message', async () => {
    authService.login.mockResolvedValue({ id: 7, username: 'alice' })
    renderPanel()

    await userEvent.type(await screen.findByLabelText('Username'), 'alice')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.click(loginSubmitButton())

    expect(await screen.findByText('Logged in successfully.')).toBeInTheDocument()
    expect(authService.login).toHaveBeenCalledWith('alice', 'password123')
    // Returning users do not see the preferences onboarding.
    expect(screen.queryByText(/Welcome to MovieHub/)).not.toBeInTheDocument()
  })

  it('shows the server error for a failed login', async () => {
    authService.login.mockRejectedValue(new Error('Invalid username or password.'))
    renderPanel()

    await userEvent.type(await screen.findByLabelText('Username'), 'alice')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password')
    await userEvent.click(loginSubmitButton())

    expect(await screen.findByText('Invalid username or password.')).toBeInTheDocument()
  })

  it('creates an account, shows preferences onboarding, and saves them per user', async () => {
    authService.register.mockResolvedValue({ id: 42, username: 'newuser' })
    renderPanel()

    await userEvent.click(await screen.findByRole('button', { name: 'Create User' }))
    await userEvent.type(screen.getByLabelText('Username'), 'newuser')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.type(screen.getByLabelText('Confirm Password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Create Account' }))

    expect(await screen.findByText('Welcome to MovieHub, newuser!')).toBeInTheDocument()

    await userEvent.click(screen.getByLabelText('Drama'))
    await userEvent.click(screen.getByRole('button', { name: 'Save Preferences' }))

    expect(await screen.findByText('Preferences saved successfully.')).toBeInTheDocument()

    const saved = JSON.parse(localStorage.getItem('moviehub-preferences:42'))
    expect(saved.genres).toEqual(['Drama'])
    // Nothing in localStorage contains the password.
    expect(JSON.stringify({ ...localStorage })).not.toContain('password123')
  })

  // AI-assisted - see AI-USAGE.md #11
  it('lets a new user skip the preferences onboarding without saving anything', async () => {
    authService.register.mockResolvedValue({ id: 43, username: 'skipper' })
    const onFinished = vi.fn()
    render(
      <AuthProvider>
        <AuthPanel onFinished={onFinished} />
      </AuthProvider>
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Create User' }))
    await userEvent.type(screen.getByLabelText('Username'), 'skipper')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.type(screen.getByLabelText('Confirm Password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Create Account' }))

    expect(await screen.findByText('Welcome to MovieHub, skipper!')).toBeInTheDocument()

    // No genre chosen: skipping must not ask for one.
    await userEvent.click(screen.getByRole('button', { name: 'Skip for now' }))

    expect(await screen.findByText('Welcome to MovieHub!')).toBeInTheDocument()
    expect(screen.queryByText('Welcome to MovieHub, skipper!')).not.toBeInTheDocument()
    expect(screen.queryByText(/select at least one favourite genre/i)).not.toBeInTheDocument()
    expect(localStorage.getItem('moviehub-preferences:43')).toBeNull()
    expect(onFinished).toHaveBeenCalledTimes(1)
  })

  it('clears the old "logged out" message when a new login fails', async () => {
    authService.fetchCurrentUser.mockResolvedValue({ id: 7, username: 'alice' })
    authService.login.mockRejectedValue(new Error('Could not reach the server. Is it running?'))
    renderPanel()

    await userEvent.click(await screen.findByRole('button', { name: 'Log out' }))
    expect(await screen.findByText('You have been logged out.')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Username'), 'alice')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.click(loginSubmitButton())

    expect(await screen.findByText('Could not reach the server. Is it running?')).toBeInTheDocument()
    expect(screen.queryByText('You have been logged out.')).not.toBeInTheDocument()
  })

  it('logs out', async () => {
    authService.fetchCurrentUser.mockResolvedValue({ id: 7, username: 'alice' })
    renderPanel()

    await userEvent.click(await screen.findByRole('button', { name: 'Log out' }))

    expect(await screen.findByText('You have been logged out.')).toBeInTheDocument()
    expect(authService.logout).toHaveBeenCalled()
    expect(screen.getByLabelText('Username')).toBeInTheDocument()
  })

  it('shows the logged-in note temporarily, then removes it while the user stays logged in', async () => {
    authService.login.mockResolvedValue({ id: 7, username: 'alice' })
    renderPanel()
    await userEvent.type(await screen.findByLabelText('Username'), 'alice')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')

    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      await userEvent.click(loginSubmitButton())
      expect(await screen.findByText('Logged in successfully.')).toBeInTheDocument()
      // The username is shown in the navbar menu, not in the note.
      expect(screen.getByText('alice')).toBeInTheDocument()

      await act(async () => {
        await vi.advanceTimersByTimeAsync(NOTICE_DURATION_MS + 100)
      })
      expect(screen.queryByText('Logged in successfully.')).not.toBeInTheDocument()
      expect(screen.getByText('alice')).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('explains that accounts are unavailable when there is no server, and can retry', async () => {
    authService.fetchCurrentUser.mockRejectedValueOnce(
      new ApiError('Could not reach the server. Is it running?', 0, { unavailable: true })
    )
    renderPanel()

    expect(await screen.findByText(/accounts are unavailable/i)).toBeInTheDocument()
    expect(screen.getByText(/you can still browse, search and use your watchlist/i)).toBeInTheDocument()
    expect(screen.queryByLabelText('Username')).not.toBeInTheDocument()

    authService.fetchCurrentUser.mockResolvedValueOnce(null)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByLabelText('Username')).toBeInTheDocument()
    expect(screen.queryByText(/accounts are unavailable/i)).not.toBeInTheDocument()
  })

  it('does not show the unavailable message for other startup errors', async () => {
    authService.fetchCurrentUser.mockRejectedValueOnce(new Error('something else'))
    renderPanel()

    expect(await screen.findByLabelText('Username')).toBeInTheDocument()
    expect(screen.queryByText(/accounts are unavailable/i)).not.toBeInTheDocument()
  })
})
