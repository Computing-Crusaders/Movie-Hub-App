// AI-assisted - see AI-USAGE.md #9
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthProvider from '../context/AuthProvider'
import * as authService from '../services/authService.js'
import LoginPage from './LoginPage'

vi.mock('../services/authService.js')

function renderAt(path) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<p>Home page</p>} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  authService.fetchCurrentUser.mockResolvedValue(null)
})

describe('LoginPage', () => {
  it('shows the login form by default, with a link to keep browsing', async () => {
    renderAt('/login')
    expect(await screen.findByRole('heading', { name: 'Log in or create an account' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Login', pressed: true })).toBeInTheDocument()
    expect(screen.queryByLabelText('Confirm Password')).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Continue browsing without an account' }),
    ).toHaveAttribute('href', '/')
  })

  it('opens the create-account form from /login?mode=create', async () => {
    renderAt('/login?mode=create')
    expect(await screen.findByLabelText('Confirm Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create User', pressed: true })).toBeInTheDocument()
  })

  it('goes back to the movies after a successful login', async () => {
    authService.login.mockResolvedValue({ id: 1, username: 'david' })
    renderAt('/login')

    await userEvent.type(await screen.findByLabelText('Username'), 'david')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    const submit = screen
      .getAllByRole('button', { name: 'Login' })
      .find((button) => button.type === 'submit')
    await userEvent.click(submit)

    expect(await screen.findByText('Home page')).toBeInTheDocument()
  })

  it('explains that accounts are unavailable when there is no server', async () => {
    authService.fetchCurrentUser.mockRejectedValue({ unavailable: true })
    renderAt('/login')
    expect(await screen.findByText(/Accounts are unavailable/)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Continue browsing without an account' }),
    ).toBeInTheDocument()
  })
})
