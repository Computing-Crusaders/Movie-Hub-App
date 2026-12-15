// AI-assisted - see AI-USAGE.md #2 (updated for routing in #3)
import { AuthContext } from './context/authContext.js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import {
  discoverMovies,
  getMovieDetails,
  getPopularMovies,
  searchMovies,
} from './services/movieService.js'

vi.mock('./services/movieService.js', () => ({
  getPopularMovies: vi.fn(),
  searchMovies: vi.fn(),
  discoverMovies: vi.fn(),
  getMovieDetails: vi.fn(),
}))
vi.mock('./services/genreService.js', () => ({
  getGenres: vi.fn().mockResolvedValue([
    { id: 878, name: 'Science Fiction' },
    { id: 18, name: 'Drama' },
  ]),
}))
// The account panel is covered by its own tests and needs the AuthProvider.
vi.mock('./components/AuthPanel', () => ({ default: () => null }))
vi.mock('./components/UserMenu', () => ({ default: () => null }))
vi.mock('./components/AuthNotice', () => ({ default: () => null }))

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

// App uses routes now, so tests render it inside a router starting at the given URL.

function renderApp(path = '/') {
  const mockAuth = {
    user: null,
    loading: false,
  }

  return render(
    <AuthContext.Provider value={mockAuth}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </AuthContext.Provider>
  )
}


// The stats page is lazy loaded (it carries Recharts). Load it once up front so the
// /stats test does not have to wait for the chunk on a slow machine.
beforeAll(async () => {
  await import('./components/StatsPage.jsx')
}, 60000)

beforeEach(() => {
  vi.clearAllMocks()
  getMovieDetails.mockResolvedValue({ ...dune, runtime: 155 })
})

describe('App browse page with TMDB data', () => {
  it('shows a loading state, then the movies and the TMDB attribution', async () => {
    getPopularMovies.mockResolvedValue([dune])
    renderApp()
    expect(screen.getByRole('status')).toHaveTextContent('Loading movies')
    expect(await screen.findByRole('link', { name: 'Dune' })).toBeInTheDocument()
    expect(screen.getByText(/not endorsed or certified/i)).toBeInTheDocument()
  })

  it('shows the error message with a working retry button', async () => {
    getPopularMovies.mockRejectedValueOnce(new Error('TMDB API key is missing.'))
    renderApp()
    expect(await screen.findByRole('alert')).toHaveTextContent('TMDB API key is missing.')

    getPopularMovies.mockResolvedValueOnce([dune])
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('link', { name: 'Dune' })).toBeInTheDocument()
  })

  it('shows an empty state with a clear button when a search has no results', async () => {
    getPopularMovies.mockResolvedValue([dune])
    searchMovies.mockResolvedValue([])
    renderApp()
    await screen.findByRole('link', { name: 'Dune' })

    await userEvent.type(screen.getByRole('searchbox'), 'zzzz')
    expect(await screen.findByText('No movies match "zzzz".')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(await screen.findByRole('link', { name: 'Dune' })).toBeInTheDocument()
  })

  it('opens a movie at /movie/:id and loads its details from TMDB', async () => {
    getPopularMovies.mockResolvedValue([dune])
    renderApp()
    await userEvent.click(await screen.findByRole('link', { name: 'Dune' }))
    await waitFor(() => expect(screen.getByText(/155 min/)).toBeInTheDocument())
    // The id now comes from the URL, so it arrives as a string
    expect(getMovieDetails).toHaveBeenCalledWith('1', expect.any(Object))
  })

  it('loads a movie directly from a deep link', async () => {
    getPopularMovies.mockResolvedValue([])
    renderApp('/movie/1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dune' })).toBeInTheDocument()
  })

  // AI-assisted - see AI-USAGE.md #15
  it('opens the stats page at /stats and charts the saved movies', async () => {
    getPopularMovies.mockResolvedValue([])
    localStorage.setItem('moviehub-watchlist', JSON.stringify([dune]))
    renderApp('/stats')
    expect(
      await screen.findByRole('heading', { name: 'My Stats' }, { timeout: 10000 }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Saved movies by genre' })).toBeInTheDocument()
    const genreCard = screen.getByRole('region', { name: 'Saved movies by genre' })
    expect(genreCard.querySelectorAll('.recharts-bar-rectangle')).toHaveLength(1)
  }, 20000)

  it('shows a not found page for unknown routes', () => {
    getPopularMovies.mockResolvedValue([])
    renderApp('/nope')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})

// AI-assisted - see AI-USAGE.md #7
describe('App genre filter and sort', () => {
  it('browses by genre through TMDB discover', async () => {
    getPopularMovies.mockResolvedValue([dune])
    discoverMovies.mockResolvedValue([{ ...dune, id: 2, title: 'Arrival' }])
    renderApp()
    await screen.findByRole('link', { name: 'Dune' })

    await userEvent.selectOptions(await screen.findByLabelText('Genre'), 'Science Fiction')

    expect(await screen.findByRole('link', { name: 'Arrival' })).toBeInTheDocument()
    expect(discoverMovies.mock.calls.at(-1)[0]).toMatchObject({ genreId: '878', sort: 'default' })
    expect(screen.getByRole('heading', { name: 'Science Fiction Movies' })).toBeInTheDocument()
  })

  it('browses by sort order through TMDB discover', async () => {
    getPopularMovies.mockResolvedValue([dune])
    discoverMovies.mockResolvedValue([{ ...dune, id: 3, title: 'Parasite' }])
    renderApp()
    await screen.findByRole('link', { name: 'Dune' })

    await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'Highest rated')

    expect(await screen.findByRole('link', { name: 'Parasite' })).toBeInTheDocument()
    expect(discoverMovies.mock.calls.at(-1)[0]).toMatchObject({ genreId: '', sort: 'rating' })
  })

  it('passes the genre and sort to search, so all three work together', async () => {
    getPopularMovies.mockResolvedValue([dune])
    searchMovies.mockResolvedValue([dune])
    renderApp()
    await screen.findByRole('link', { name: 'Dune' })

    await userEvent.selectOptions(await screen.findByLabelText('Genre'), 'Science Fiction')
    await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'Title A-Z')
    await userEvent.type(screen.getByRole('searchbox'), 'dune')

    await waitFor(() => expect(searchMovies).toHaveBeenCalled())
    expect(searchMovies.mock.calls.at(-1)[0]).toBe('dune')
    expect(searchMovies.mock.calls.at(-1)[1]).toMatchObject({ genreId: '878', sort: 'title' })
  })

  it('offers a way back when a genre has no results', async () => {
    getPopularMovies.mockResolvedValue([dune])
    discoverMovies.mockResolvedValue([])
    renderApp()
    await screen.findByRole('link', { name: 'Dune' })

    await userEvent.selectOptions(await screen.findByLabelText('Genre'), 'Drama')
    await userEvent.click(await screen.findByRole('button', { name: 'Show all genres' }))

    expect(await screen.findByRole('link', { name: 'Dune' })).toBeInTheDocument()
    expect(screen.getByLabelText('Genre')).toHaveValue('')
  })
})
