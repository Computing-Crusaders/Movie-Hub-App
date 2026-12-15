// AI-assisted - see AI-USAGE.md #15
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AuthContext } from '../context/authContext.js'
import { reviewsStorageKey } from '../hooks/useReviews'
import StatsPage from './StatsPage'

const movies = [
  { id: 1, title: 'Dune', year: 2021, rating: 8, genres: ['Science Fiction'] },
  { id: 2, title: 'Heat', year: 1995, rating: 7.9, genres: ['Crime', 'Drama'] },
]

function renderStats({ auth = { user: null, loading: false }, saved = movies } = {}) {
  return render(
    <AuthContext.Provider value={auth}>
      <StatsPage movies={saved} />
    </AuthContext.Provider>,
  )
}

describe('StatsPage', () => {
  it('shows the page heading and a section for each chart', () => {
    renderStats()
    expect(screen.getByRole('heading', { name: 'My Stats' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Saved movies by genre' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Saved movies by decade' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Your review ratings' })).toBeInTheDocument()
  })

  it('charts the saved movies it is given', () => {
    renderStats()
    // Science Fiction, Crime and Drama
    const genreCard = screen.getByRole('region', { name: 'Saved movies by genre' })
    expect(genreCard.querySelectorAll('.recharts-bar-rectangle')).toHaveLength(3)
    // 1990s and 2020s
    const decadeCard = screen.getByRole('region', { name: 'Saved movies by decade' })
    expect(decadeCard.querySelectorAll('.recharts-bar-rectangle')).toHaveLength(2)
    expect(screen.queryByText(/No genre data yet/)).not.toBeInTheDocument()
  })

  it('still renders when nothing is saved', () => {
    renderStats({ saved: [] })
    expect(screen.getByRole('heading', { name: 'My Stats' })).toBeInTheDocument()
    expect(screen.getByText(/No genre data yet/)).toBeInTheDocument()
  })

  it('waits for the account check before showing charts', () => {
    renderStats({ auth: { user: null, loading: true } })
    expect(screen.getByRole('status')).toHaveTextContent('Loading your stats')
    expect(screen.queryByRole('heading', { name: 'Saved movies by genre' })).not.toBeInTheDocument()
  })

  it('reads reviews for the signed-in user without throwing on stored data', () => {
    localStorage.setItem(
      reviewsStorageKey(7),
      JSON.stringify({ 1: { rating: 5, review: 'Great' } }),
    )
    renderStats({ auth: { user: { id: 7, username: 'david' }, loading: false } })
    expect(screen.getByRole('heading', { name: 'My Stats' })).toBeInTheDocument()
  })
})
