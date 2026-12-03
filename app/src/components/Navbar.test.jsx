// AI-assisted - see AI-USAGE.md #9
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../context/authContext.js'
import Navbar from './Navbar'

function renderNavbar(auth) {
  return render(
    <AuthContext.Provider value={{ logout: vi.fn(), notice: '', ...auth }}>
      <MemoryRouter>
        <Navbar onBrowse={() => {}} />
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('Navbar login buttons', () => {
  it('shows Log in and Sign up links when logged out', () => {
    renderNavbar({ user: null, loading: false })
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/login?mode=create')
  })

  it('hides them while the session is still being checked', () => {
    renderNavbar({ user: null, loading: true })
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign up' })).not.toBeInTheDocument()
  })

  it('shows the user menu instead when logged in', () => {
    renderNavbar({ user: { id: 1, username: 'david' }, loading: false })
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
  })

  it('shows the status note from the auth context', () => {
    renderNavbar({ user: null, loading: false, notice: 'Logged out.' })
    expect(screen.getByRole('status')).toHaveTextContent('Logged out.')
  })
})

// AI-assisted - see AI-USAGE.md #15
describe('Navbar stats link', () => {
  it('links to the stats page', () => {
    renderNavbar({ user: null, loading: false })
    expect(screen.getByRole('link', { name: 'Stats' })).toHaveAttribute('href', '/stats')
  })
})
