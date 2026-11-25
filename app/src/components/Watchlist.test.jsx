// AI-assisted - see AI-USAGE.md #14
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import Watchlist from './Watchlist'

const dune = { id: 438631, title: 'Dune', poster: 'dune.jpg', year: 2021, rating: 7.8 }
const arrival = { id: 329865, title: 'Arrival', poster: 'arrival.jpg', year: 2016, rating: 7.6 }

function renderWatchlist(props = {}) {
  return render(
    <MemoryRouter>
      <Watchlist movies={[dune, arrival]} onRemove={() => {}} {...props} />
    </MemoryRouter>
  )
}

describe('Watchlist', () => {
  it('shows a poster, year and rating for each saved movie', () => {
    renderWatchlist()

    expect(screen.getByRole('img', { name: 'Dune poster' })).toHaveAttribute('src', 'dune.jpg')
    expect(screen.getByRole('img', { name: 'Arrival poster' })).toBeInTheDocument()
    expect(screen.getByText(/2021/)).toHaveTextContent('2021 · ★ 7.8/10')
  })

  it('links each saved movie to its detail page', () => {
    renderWatchlist()

    expect(screen.getByRole('link', { name: 'View details for Dune' })).toHaveAttribute(
      'href',
      '/movie/438631'
    )
    expect(screen.getByRole('link', { name: 'View details for Arrival' })).toHaveAttribute(
      'href',
      '/movie/329865'
    )
  })

  it('removes the right movie with its Remove button', async () => {
    const onRemove = vi.fn()
    renderWatchlist({ onRemove })

    await userEvent.click(screen.getByRole('button', { name: 'Remove Arrival from Watchlist' }))

    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(onRemove).toHaveBeenCalledWith(329865)
  })

  it('has one Remove button per saved movie', () => {
    renderWatchlist()

    const buttons = screen.getAllByRole('button', { name: /remove .* from watchlist/i })
    expect(buttons).toHaveLength(2)
  })

  it('handles a movie with no poster, year or rating', () => {
    renderWatchlist({ movies: [{ id: 9, title: 'Mystery' }] })

    expect(screen.getByText('No poster available')).toBeInTheDocument()
    expect(screen.getByText('Year unavailable')).toBeInTheDocument()
    expect(screen.queryByText(/★/)).not.toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('skips saved entries that have no id', () => {
    renderWatchlist({ movies: [dune, null, { title: 'No id' }] })

    const links = screen.getAllByRole('link', { name: /view details for/i })
    expect(links).toHaveLength(1)
    expect(within(links[0]).getByText('2021 · ★ 7.8/10')).toBeInTheDocument()
  })

  it('shows an empty state when nothing is saved', () => {
    renderWatchlist({ movies: [] })

    expect(screen.getByText('No movies saved yet.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument()
  })
})
