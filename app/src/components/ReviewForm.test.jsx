// AI-assisted - see AI-USAGE.md
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ReviewForm from './ReviewForm'

describe('ReviewForm', () => {
  it('shows an error, focuses the rating and does not save without a rating', async () => {
    const onSave = vi.fn()
    render(<ReviewForm movieId={1} onSave={onSave} />)

    await userEvent.click(screen.getByRole('button', { name: 'Save Review' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Please select a rating.')
    expect(screen.getByLabelText('Your Rating')).toHaveFocus()
    expect(screen.getByLabelText('Your Rating')).toHaveAttribute('aria-invalid', 'true')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('saves a trimmed review with a numeric rating', async () => {
    const onSave = vi.fn().mockReturnValue(true)
    render(<ReviewForm movieId={42} onSave={onSave} />)

    await userEvent.selectOptions(screen.getByLabelText('Your Rating'), '4')
    await userEvent.type(screen.getByLabelText('Your Review'), '  Loved it  ')
    await userEvent.click(screen.getByRole('button', { name: 'Save Review' }))

    expect(onSave).toHaveBeenCalledWith(42, { rating: 4, review: 'Loved it' })
    expect(screen.getByRole('status')).toHaveTextContent('Review saved.')
  })

  it('pre-fills a saved review and offers to update it', async () => {
    const onSave = vi.fn().mockReturnValue(true)
    render(<ReviewForm movieId={7} savedReview={{ rating: 2, review: 'Meh' }} onSave={onSave} />)

    expect(screen.getByLabelText('Your Rating')).toHaveValue('2')
    expect(screen.getByLabelText('Your Review')).toHaveValue('Meh')

    await userEvent.selectOptions(screen.getByLabelText('Your Rating'), '5')
    await userEvent.click(screen.getByRole('button', { name: 'Update Review' }))

    expect(onSave).toHaveBeenCalledWith(7, { rating: 5, review: 'Meh' })
    expect(screen.getByRole('status')).toHaveTextContent('Review updated.')
  })

  it('shows a storage error when saving fails', async () => {
    render(<ReviewForm movieId={1} onSave={() => false} />)

    await userEvent.selectOptions(screen.getByLabelText('Your Rating'), '3')
    await userEvent.click(screen.getByRole('button', { name: 'Save Review' }))

    expect(screen.getByRole('alert')).toHaveTextContent('could not be saved')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('clears the rating error once a rating is chosen', async () => {
    render(<ReviewForm movieId={1} onSave={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Save Review' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await userEvent.selectOptions(screen.getByLabelText('Your Rating'), '5')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
