// AI-assisted - see AI-USAGE.md #2
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { getMovieDetails, getPopularMovies, searchMovies } from './services/movieService.js'

vi.mock('./services/movieService.js', () => ({
  getPopularMovies: vi.fn(),
  searchMovies: vi.fn(),
  getMovieDetails: vi.fn(),
}))
// The account panel is covered by its own tests and needs the AuthProvider.
vi.mock('./components/AuthPanel', () => ({ default: () => null }))
vi.mock('./components/UserMenu', () => ({ default: () => null }))

const dune = {
  id: 1,
  title: 'Dune',
  poster: 'x',
  year: 2021,
  rating: 8,
  runtime: null,
  genres: ['Science Fiction'],
  overview: 'Sand.',
}

beforeEach(() => {
  vi.clearAllMocks()
  getMovieDetails.mockResolvedValue({ ...dune, runtime: 155 })
})

describe('App browse page with TMDB data', () => {
  it('shows a loading state, then the movies and the TMDB attribution', async () => {
    getPopularMovies.mockResolvedValue([dune])
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading movies')
    expect(await screen.findByRole('button', { name: 'Dune' })).toBeInTheDocument()
    expect(screen.getByText(/not endorsed or certified/i)).toBeInTheDocument()
  })

  it('shows the error message with a working retry button', async () => {
    getPopularMovies.mockRejectedValueOnce(new Error('TMDB API key is missing.'))
    render(<App />)
    expect(await screen.findByRole('alert')).toHaveTextContent('TMDB API key is missing.')

    getPopularMovies.mockResolvedValueOnce([dune])
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('button', { name: 'Dune' })).toBeInTheDocument()
  })

  it('shows an empty state with a clear button when a search has no results', async () => {
    getPopularMovies.mockResolvedValue([dune])
    searchMovies.mockResolvedValue([])
    render(<App />)
    await screen.findByRole('button', { name: 'Dune' })

    await userEvent.type(screen.getByRole('searchbox'), 'zzzz')
    expect(await screen.findByText('No movies match "zzzz".')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(await screen.findByRole('button', { name: 'Dune' })).toBeInTheDocument()
  })

  it('opens a movie and fills in the runtime from TMDB details', async () => {
    getPopularMovies.mockResolvedValue([dune])
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: 'Dune' }))
    await waitFor(() => expect(screen.getByText(/155 min/)).toBeInTheDocument())
    expect(getMovieDetails).toHaveBeenCalledWith(1, expect.any(Object))
  })
})
