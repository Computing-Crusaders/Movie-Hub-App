// AI-assisted - see AI-USAGE.md #8
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ReviewForm from './ReviewForm'

const KEY = 'moviehub-review-42'

describe('ReviewForm', () => {
  it('starts as an empty form for a movie with no saved review', () => {
    render(<ReviewForm movieId={42} />)
    expect(screen.getByLabelText('Your Rating')).toHaveValue('')
    expect(screen.getByLabelText('Your Review')).toHaveValue('')
    expect(screen.queryByRole('button', { name: 'Edit review' })).not.toBeInTheDocument()
  })

  it('does not save without a rating', async () => {
    render(<ReviewForm movieId={42} />)
    await userEvent.type(screen.getByLabelText('Your Review'), 'Great')
    await userEvent.click(screen.getByRole('button', { name: 'Save Review' }))
    expect(localStorage.getItem(KEY)).toBeNull()
    expect(screen.getByLabelText('Your Rating')).toBeInTheDocument()
  })

  it('saves the review for this movie and shows it as text', async () => {
    render(<ReviewForm movieId={42} />)
    await userEvent.selectOptions(screen.getByLabelText('Your Rating'), '4')
    await userEvent.type(screen.getByLabelText('Your Review'), 'Loved it')
    await userEvent.click(screen.getByRole('button', { name: 'Save Review' }))

    expect(JSON.parse(localStorage.getItem(KEY))).toEqual({ rating: '4', review: 'Loved it' })
    expect(screen.getByText('Your rating: 4 / 5')).toBeInTheDocument()
    expect(screen.getByText('Loved it')).toBeInTheDocument()
    expect(screen.queryByLabelText('Your Review')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Review saved.')
  })

  it('shows an already saved review as text after a reload', () => {
    localStorage.setItem(KEY, JSON.stringify({ rating: '5', review: 'Masterpiece' }))
    render(<ReviewForm movieId={42} />)
    expect(screen.getByText('Your rating: 5 / 5')).toBeInTheDocument()
    expect(screen.getByText('Masterpiece')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save Review' })).not.toBeInTheDocument()
  })

  it('keeps reviews separate per movie', () => {
    localStorage.setItem(KEY, JSON.stringify({ rating: '5', review: 'Masterpiece' }))
    render(<ReviewForm movieId={43} />)
    expect(screen.queryByText('Masterpiece')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Your Rating')).toHaveValue('')
  })

  it('edits an existing review and keeps the old one if cancelled', async () => {
    localStorage.setItem(KEY, JSON.stringify({ rating: '3', review: 'Okay' }))
    render(<ReviewForm movieId={42} />)

    await userEvent.click(screen.getByRole('button', { name: 'Edit review' }))
    expect(screen.getByLabelText('Your Rating')).toHaveValue('3')
    expect(screen.getByLabelText('Your Review')).toHaveValue('Okay')

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Okay')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Edit review' }))
    await userEvent.selectOptions(screen.getByLabelText('Your Rating'), '5')
    await userEvent.clear(screen.getByLabelText('Your Review'))
    await userEvent.type(screen.getByLabelText('Your Review'), 'Better the second time')
    await userEvent.click(screen.getByRole('button', { name: 'Save Review' }))

    expect(JSON.parse(localStorage.getItem(KEY))).toEqual({
      rating: '5',
      review: 'Better the second time',
    })
    expect(screen.getByText('Your rating: 5 / 5')).toBeInTheDocument()
  })

  it('says so when a rating was saved without any written review', () => {
    localStorage.setItem(KEY, JSON.stringify({ rating: '2', review: '' }))
    render(<ReviewForm movieId={42} />)
    expect(screen.getByText('No written review.')).toBeInTheDocument()
  })
})
