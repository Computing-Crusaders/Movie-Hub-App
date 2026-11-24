// AI-assisted - see AI-USAGE.md #8
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import MovieGrid from './MovieGrid'
import QuickView from './QuickView'

const dune = {
  id: 438631,
  title: 'Dune',
  poster: 'dune.jpg',
  year: 2021,
  rating: 7.8,
  genres: ['Science Fiction'],
  overview: 'Sand and spice.',
}

function renderGrid(props = {}) {
  return render(
    <MemoryRouter>
      <MovieGrid movies={[dune]} {...props} />
    </MemoryRouter>,
  )
}

describe('QuickView', () => {
  it('shows brief info and a link to the full detail page', () => {
    render(
      <MemoryRouter>
        <QuickView movie={dune} onClose={() => {}} />
      </MemoryRouter>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Dune' })
    expect(dialog).toHaveTextContent('2021')
    expect(dialog).toHaveTextContent('Sand and spice.')
    expect(screen.getByRole('link', { name: 'View more info' })).toHaveAttribute(
      'href',
      '/movie/438631',
    )
  })

  it('shortens a long overview', () => {
    const long = 'x'.repeat(400)
    render(
      <MemoryRouter>
        <QuickView movie={{ ...dune, overview: long }} onClose={() => {}} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('dialog')).toHaveTextContent('...')
    expect(screen.getByRole('dialog').textContent).not.toContain(long)
  })

  it('closes with the Close button, Escape, and a click on the background', async () => {
    const onClose = vi.fn()
    const { container } = render(
      <MemoryRouter>
        <QuickView movie={dune} onClose={onClose} />
      </MemoryRouter>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)

    await userEvent.click(container.querySelector('.quick-view-backdrop'))
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('moves focus into the dialog when it opens', () => {
    render(
      <MemoryRouter>
        <QuickView movie={dune} onClose={() => {}} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
  })
})

describe('MovieGrid quick view', () => {
  it('opens the quick view when a poster is clicked, and closes it again', async () => {
    renderGrid()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Quick view: Dune' }))
    expect(screen.getByRole('dialog', { name: 'Dune' })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Quick view: Dune' })).toHaveFocus()
  })

  it('can add to the watchlist from the quick view', async () => {
    const onAdd = vi.fn()
    renderGrid({ onAddToWatchlist: onAdd, isSaved: () => false })
    await userEvent.click(screen.getByRole('button', { name: 'Quick view: Dune' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add to watchlist' }))
    expect(onAdd).toHaveBeenCalledWith(dune)
  })

  it('still links the title to the detail page', () => {
    renderGrid()
    expect(screen.getByRole('link', { name: 'Dune' })).toHaveAttribute('href', '/movie/438631')
  })
})
