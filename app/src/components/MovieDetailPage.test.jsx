// AI-assisted - see AI-USAGE.md #3
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MovieDetailPage from './MovieDetailPage'
import { getMovieDetails } from '../services/movieService.js'

vi.mock('../services/movieService.js', () => ({ getMovieDetails: vi.fn() }))
// The review form is Swhaib's slice and has its own tests
vi.mock('./ReviewForm', () => ({ default: () => null }))
// Logged out, auth finished loading (the page reads the user to pick whose reviews to show)
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: null, loading: false }) }))

const longOverview =
  'A depressed man suffering from insomnia meets a strange soap salesman and soon finds himself ' +
  'living in his squalid house after his perfect apartment is destroyed in a mysterious fire.'

const fightClub = {
  id: 550,
  title: 'Fight Club',
  poster: 'poster.jpg',
  year: 1999,
  releaseDate: '1999-10-15',
  rating: 8.4,
  popularity: 50,
  runtime: 139,
  genres: ['Drama'],
  overview: longOverview,
}

function renderAt(path, props = {}) {
  const handlers = { onAdd: vi.fn(), onRemove: vi.fn(), isSaved: () => false, ...props }
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<p>Browse page</p>} />
        <Route path="/movie/:id" element={<MovieDetailPage {...handlers} />} />
      </Routes>
    </MemoryRouter>
  )
  return handlers
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
})

describe('MovieDetailPage', () => {
  it('shows a loading state, then the movie for the id in the URL', async () => {
    getMovieDetails.mockResolvedValue(fightClub)
    renderAt('/movie/550')

    expect(screen.getByRole('status')).toHaveTextContent('Loading movie')
    expect(await screen.findByRole('heading', { level: 1, name: 'Fight Club' })).toBeInTheDocument()
    expect(screen.getByText('1999 • 139 min • Drama')).toBeInTheDocument()
    expect(getMovieDetails).toHaveBeenCalledWith('550', expect.objectContaining({ signal: expect.anything() }))
  })

  it('shows the error and loads the movie after Try again', async () => {
    getMovieDetails
      .mockRejectedValueOnce(new Error('TMDB is down'))
      .mockResolvedValueOnce(fightClub)
    renderAt('/movie/550')

    expect(await screen.findByRole('alert')).toHaveTextContent('TMDB is down')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Fight Club' })).toBeInTheDocument()
  })

  it('rejects a non-numeric id without calling TMDB', () => {
    renderAt('/movie/abc')

    expect(screen.getByRole('alert')).toHaveTextContent("That movie link isn't valid.")
    expect(getMovieDetails).not.toHaveBeenCalled()
  })

  it('goes back to the browse page', async () => {
    getMovieDetails.mockResolvedValue(fightClub)
    renderAt('/movie/550')

    await userEvent.click(await screen.findByRole('link', { name: /back to movies/i }))
    expect(screen.getByText('Browse page')).toBeInTheDocument()
  })

  it('adds the movie to the watchlist', async () => {
    getMovieDetails.mockResolvedValue(fightClub)
    const { onAdd } = renderAt('/movie/550')

    await userEvent.click(await screen.findByRole('button', { name: 'Add to Watchlist' }))
    expect(onAdd).toHaveBeenCalledWith(fightClub)
  })

  it('leaves out the runtime when TMDB has none', async () => {
    getMovieDetails.mockResolvedValue({ ...fightClub, runtime: null })
    renderAt('/movie/550')

    expect(await screen.findByText('1999 • Drama')).toBeInTheDocument()
    expect(screen.queryByText(/null min/)).not.toBeInTheDocument()
  })

  it('expands and collapses a long overview', async () => {
    getMovieDetails.mockResolvedValue(fightClub)
    renderAt('/movie/550')

    const toggle = await screen.findByRole('button', { name: 'Read more' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(longOverview)).not.toBeInTheDocument()

    await userEvent.click(toggle)
    expect(screen.getByText(longOverview)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true')
  })
})