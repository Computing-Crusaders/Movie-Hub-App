// AI-assisted - see AI-USAGE.md #5
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import Hero from './Hero.jsx'

function renderHero() {
  return render(
    <MemoryRouter>
      <Hero />
      <input id="movie-search" aria-label="Search movies" />
    </MemoryRouter>
  )
}

describe('Hero', () => {
  it('has the page heading and a link to the watchlist', () => {
    renderHero()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Find your next favorite movie' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My watchlist' })).toHaveAttribute('href', '/watchlist')
  })

  it('moves the focus to the search box from the Search movies button', async () => {
    renderHero()
    await userEvent.click(screen.getByRole('button', { name: 'Search movies' }))
    expect(screen.getByLabelText('Search movies', { selector: 'input' })).toHaveFocus()
  })
})
