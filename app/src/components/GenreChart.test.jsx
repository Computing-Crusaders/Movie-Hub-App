// AI-assisted - see AI-USAGE.md #15
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import GenreChart from './GenreChart'

const movies = [
  { id: 1, title: 'Dune', genres: ['Science Fiction', 'Adventure'] },
  { id: 2, title: 'Arrival', genres: ['Science Fiction', 'Drama'] },
]

describe('GenreChart', () => {
  it('shows a heading and a message when there is nothing to chart', () => {
    const { container } = render(<GenreChart movies={[]} />)
    expect(screen.getByRole('heading', { name: 'Saved movies by genre' })).toBeInTheDocument()
    expect(screen.getByText(/No genre data yet/)).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })

  it('draws a Recharts bar chart when movies have genres', () => {
    const { container } = render(<GenreChart movies={movies} />)
    expect(screen.queryByText(/No genre data yet/)).not.toBeInTheDocument()
    expect(container.querySelector('.recharts-wrapper')).toBeInTheDocument()
    expect(container.querySelector('svg.recharts-surface')).toBeInTheDocument()
  })

  it('draws one bar per genre', () => {
    // Science Fiction, Adventure and Drama. (jsdom cannot measure text, so the axis
    // labels themselves are not rendered here; the bars are.)
    const { container } = render(<GenreChart movies={movies} />)
    expect(container.querySelectorAll('.recharts-bar-rectangle')).toHaveLength(3)
  })

  it('merges the smallest genres into an "Other" bar past six genres', () => {
    const many = [
      { id: 1, genres: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] },
    ]
    const { container } = render(<GenreChart movies={many} />)
    expect(container.querySelectorAll('.recharts-bar-rectangle')).toHaveLength(6)
  })
})
