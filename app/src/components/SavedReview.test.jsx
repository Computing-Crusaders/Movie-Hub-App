// AI-assisted - see AI-USAGE.md
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SavedReview from './SavedReview'

describe('SavedReview', () => {
  it('renders nothing when there is no saved review', () => {
    const { container } = render(<SavedReview review={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the rating and the review text', () => {
    render(<SavedReview review={{ rating: 4, review: 'Great ending' }} />)

    expect(screen.getByRole('heading', { name: 'Your Saved Review' })).toBeInTheDocument()
    expect(screen.getByText(/Your rating: 4\/5/)).toBeInTheDocument()
    expect(screen.getByText('Great ending')).toBeInTheDocument()
  })

  it('says so when a rating was saved without any text', () => {
    render(<SavedReview review={{ rating: 2, review: '' }} />)
    expect(screen.getByText('You did not write a review for this movie.')).toBeInTheDocument()
  })
})
