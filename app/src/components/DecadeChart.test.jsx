// AI-assisted - see AI-USAGE.md #16
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DecadeChart from './DecadeChart'

const movies = [
  { id: 1, title: 'Iron Man', year: 2008, rating: 7.7 },
  { id: 2, title: 'Kalki 2898-AD', year: 2024, rating: 6.4 },
  { id: 3, title: 'The Odyssey', year: 2026, rating: 8 },
]

describe('DecadeChart', () => {
  it('shows a message when there is no decade data', () => {
    const { container } = render(<DecadeChart movies={[]} />)

    expect(
      screen.getByRole('heading', { name: 'Saved movies by decade' })
    ).toBeInTheDocument()

    expect(screen.getByText(/No decade data yet/)).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })

  it('draws one bar per decade', () => {
    const { container } = render(<DecadeChart movies={movies} />)

    expect(screen.queryByText(/No decade data yet/)).not.toBeInTheDocument()
    expect(container.querySelector('.recharts-wrapper')).toBeInTheDocument()
    expect(
      container.querySelectorAll('.recharts-bar-rectangle')
    ).toHaveLength(2)
  })
})