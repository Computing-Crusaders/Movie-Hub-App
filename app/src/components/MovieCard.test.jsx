// AI-assisted - see AI-USAGE.md #3
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import MovieCard from './MovieCard'

const dune = { id: 438631, title: 'Dune', poster: 'dune.jpg', year: 2021, rating: 7.8 }

function renderCard(props = {}) {
  return render(
    <MemoryRouter>
      <MovieCard movie={dune} {...props} />
    </MemoryRouter>
  )
}

describe('MovieCard', () => {
  it('links the title to the movie detail route', () => {
    renderCard()
    expect(screen.getByRole('link', { name: 'Dune' })).toHaveAttribute('href', '/movie/438631')
  })

  it('shows the poster with alt text, year, and rating', () => {
    renderCard()
    expect(screen.getByRole('img', { name: 'Poster for Dune' })).toBeInTheDocument()
    expect(screen.getByText('2021')).toBeInTheDocument()
    expect(screen.getByText('TMDB Rating: 7.8/10')).toBeInTheDocument()
  })

  it('adds the movie to the watchlist', async () => {
    const onAddToWatchlist = vi.fn()
    renderCard({ onAddToWatchlist, isSaved: false })

    await userEvent.click(screen.getByRole('button', { name: 'Add Dune to watchlist' }))
    expect(onAddToWatchlist).toHaveBeenCalledWith(dune)
  })

  it('disables the button once the movie is saved', () => {
    renderCard({ onAddToWatchlist: vi.fn(), isSaved: true })
    const button = screen.getByRole('button', { name: 'Add Dune to watchlist' })
    expect(button).toBeDisabled()
    expect(button).toHaveTextContent('Already Saved')
  })

  it('hides the watchlist button when no handler is passed', () => {
    renderCard()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('says when the year is unknown', () => {
    renderCard({ movie: { ...dune, year: null } })
    expect(screen.getByText('Year unknown')).toBeInTheDocument()
  })
})