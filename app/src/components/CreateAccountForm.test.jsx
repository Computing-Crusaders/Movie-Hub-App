// AI-assisted - see AI-USAGE.md #1
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import CreateAccountForm from './CreateAccountForm'

async function fillAndSubmit({ username = 'alice', password = 'password123', confirm = 'password123' }) {
  if (username) await userEvent.type(screen.getByLabelText('Username'), username)
  if (password) await userEvent.type(screen.getByLabelText('Password'), password)
  if (confirm) await userEvent.type(screen.getByLabelText('Confirm Password'), confirm)
  await userEvent.click(screen.getByRole('button', { name: 'Create Account' }))
}

describe('CreateAccountForm', () => {
  it('has labelled fields, including password confirmation', () => {
    render(<CreateAccountForm onSubmit={vi.fn()} />)

    expect(screen.getByLabelText('Username')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    expect(screen.getByLabelText('Confirm Password')).toHaveAttribute('type', 'password')
  })

  it('asks for a username and password', async () => {
    const onSubmit = vi.fn()
    render(<CreateAccountForm onSubmit={onSubmit} />)

    await fillAndSubmit({ username: '', password: '', confirm: '' })

    expect(screen.getByText('Please enter a username and password.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects usernames outside 3-30 characters', async () => {
    const onSubmit = vi.fn()
    render(<CreateAccountForm onSubmit={onSubmit} />)

    await fillAndSubmit({ username: 'ab' })

    expect(screen.getByText('Username must be 3-30 characters.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects passwords outside 8-128 characters', async () => {
    const onSubmit = vi.fn()
    render(<CreateAccountForm onSubmit={onSubmit} />)

    await fillAndSubmit({ password: 'short', confirm: 'short' })

    expect(screen.getByText('Password must be 8-128 characters.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('asks the user to confirm the password', async () => {
    const onSubmit = vi.fn()
    render(<CreateAccountForm onSubmit={onSubmit} />)

    await fillAndSubmit({ confirm: '' })

    expect(screen.getByText('Please confirm your password.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects mismatched passwords', async () => {
    const onSubmit = vi.fn()
    render(<CreateAccountForm onSubmit={onSubmit} />)

    await fillAndSubmit({ confirm: 'different-password' })

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the trimmed username and the password when everything is valid', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    render(<CreateAccountForm onSubmit={onSubmit} />)

    await fillAndSubmit({ username: '  alice  ' })

    expect(onSubmit).toHaveBeenCalledWith('alice', 'password123')
  })

  it('shows the server error, such as a taken username', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('That username already exists.'))
    render(<CreateAccountForm onSubmit={onSubmit} />)

    await fillAndSubmit({})

    expect(await screen.findByText('That username already exists.')).toBeInTheDocument()
  })
})
