// AI-assisted - see AI-USAGE.md #1
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthProvider from '../context/AuthProvider'
import * as authService from '../services/authService.js'
import UserMenu from './UserMenu'

vi.mock('../services/authService.js')

function renderMenu() {
  return render(
    <AuthProvider>
      <UserMenu />
    </AuthProvider>
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  authService.logout.mockResolvedValue()
})

describe('UserMenu', () => {
  it('renders nothing while logged out', async () => {
    authService.fetchCurrentUser.mockResolvedValue(null)
    const { container } = renderMenu()
    await vi.waitFor(() => expect(authService.fetchCurrentUser).toHaveBeenCalled())
    expect(container).toBeEmptyDOMElement()
  })

  it('shows who is logged in with a Log out button', async () => {
    authService.fetchCurrentUser.mockResolvedValue({ id: 7, username: 'alice' })
    renderMenu()
    expect(await screen.findByText('alice')).toBeInTheDocument()
    expect(screen.getByText(/Logged in as/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(authService.logout).toHaveBeenCalled()
    expect(screen.queryByText('alice')).not.toBeInTheDocument()
  })
})
