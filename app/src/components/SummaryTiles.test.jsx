// AI-assisted - see AI-USAGE.md #17
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SummaryTiles from './SummaryTiles'

function tile(label) {
  return screen.getByText(label).closest('.summary-tile')
}

describe('SummaryTiles', () => {
  it('shows the saved count, review count, average review, and top genre', () => {
    const movies = [
      { id: 1, title: 'Dune', genres: ['Science Fiction', 'Drama'] },
      { id: 2, title: 'Oppenheimer', genres: ['Drama', 'History'] },
    ]
    const reviews = { 1: { rating: 4, review: 'Good' }, 2: { rating: 5, review: 'Great' } }

    render(<SummaryTiles movies={movies} reviews={reviews} />)

    expect(tile('Saved movies')).toHaveTextContent('2')
    expect(tile('Reviews written')).toHaveTextContent('2')
    expect(tile('Average review')).toHaveTextContent('4.5 / 5')
    expect(tile('Top genre')).toHaveTextContent('Drama')
  })

  it('shows zeros and "None yet" when nothing is saved or reviewed', () => {
    render(<SummaryTiles movies={[]} reviews={{}} />)

    expect(tile('Saved movies')).toHaveTextContent('0')
    expect(tile('Reviews written')).toHaveTextContent('0')
    expect(tile('Average review')).toHaveTextContent('None yet')
    expect(tile('Top genre')).toHaveTextContent('None yet')
  })

  it('still works when no props are passed', () => {
    render(<SummaryTiles />)
    expect(tile('Saved movies')).toHaveTextContent('0')
  })
})