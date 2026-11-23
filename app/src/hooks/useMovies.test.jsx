// AI-assisted - see AI-USAGE.md #2
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useMovies } from './useMovies.js'
import { discoverMovies, getPopularMovies, searchMovies } from '../services/movieService.js'

vi.mock('../services/movieService.js', () => ({
  getPopularMovies: vi.fn(),
  searchMovies: vi.fn(),
  discoverMovies: vi.fn(),
}))

const movie = (id, title) => ({ id, title })
const options = { debounceMs: 5 }

function deferred() {
  let resolve
  const promise = new Promise((res) => {
    resolve = res
  })
  return { promise, resolve }
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useMovies', () => {
  it('starts loading, then returns popular movies', async () => {
    getPopularMovies.mockResolvedValue([movie(1, 'A')])
    const { result } = renderHook(() => useMovies('', options))
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.movies).toEqual([movie(1, 'A')])
  })

  it('reports an error and retries on request', async () => {
    getPopularMovies.mockRejectedValueOnce(new Error('TMDB API key is missing.'))
    const { result } = renderHook(() => useMovies('', options))
    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.error.message).toBe('TMDB API key is missing.')

    getPopularMovies.mockResolvedValueOnce([movie(2, 'B')])
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.movies).toEqual([movie(2, 'B')])
    expect(result.current.error).toBeNull()
  })

  it('searches with the debounced, trimmed query', async () => {
    getPopularMovies.mockResolvedValue([movie(1, 'A')])
    searchMovies.mockResolvedValue([movie(9, 'Dune')])
    const { result, rerender } = renderHook(({ q }) => useMovies(q, options), {
      initialProps: { q: '' },
    })
    await waitFor(() => expect(result.current.status).toBe('success'))

    rerender({ q: '  dune ' })
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(searchMovies).toHaveBeenCalledTimes(1)
    expect(searchMovies.mock.calls[0][0]).toBe('dune')
    expect(result.current.movies).toEqual([movie(9, 'Dune')])
  })

  it('aborts the stale request and ignores its late response', async () => {
    const slow = deferred()
    getPopularMovies.mockReturnValue(slow.promise)
    searchMovies.mockResolvedValue([movie(9, 'Dune')])

    const { result, rerender } = renderHook(({ q }) => useMovies(q, options), {
      initialProps: { q: '' },
    })
    const popularSignal = getPopularMovies.mock.calls[0][0].signal
    expect(popularSignal.aborted).toBe(false)

    rerender({ q: 'dune' })
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(popularSignal.aborted).toBe(true)

    await act(async () => {
      slow.resolve([movie(1, 'Stale popular')])
    })
    expect(result.current.movies).toEqual([movie(9, 'Dune')])
  })

  it('ignores AbortError rejections', async () => {
    getPopularMovies.mockRejectedValue(new DOMException('aborted', 'AbortError'))
    const { result } = renderHook(() => useMovies('', options))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(result.current.status).toBe('loading')
  })

  // AI-assisted - see AI-USAGE.md #7
  it('uses discover when a genre or sort is chosen and there is no query', async () => {
    getPopularMovies.mockResolvedValue([movie(1, 'A')])
    discoverMovies.mockResolvedValue([movie(5, 'Drama film')])
    const { result, rerender } = renderHook(
      ({ genreId, sort }) => useMovies('', { ...options, genreId, sort }),
      { initialProps: { genreId: '', sort: 'default' } },
    )
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(discoverMovies).not.toHaveBeenCalled()

    rerender({ genreId: '18', sort: 'rating' })
    await waitFor(() => expect(result.current.movies).toEqual([movie(5, 'Drama film')]))
    expect(discoverMovies.mock.calls[0][0]).toMatchObject({ genreId: '18', sort: 'rating' })
  })

  it('passes genre and sort to search when there is a query', async () => {
    searchMovies.mockResolvedValue([movie(9, 'Dune')])
    const { result } = renderHook(() =>
      useMovies('dune', { ...options, genreId: '878', sort: 'title' }),
    )
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(searchMovies.mock.calls[0][1]).toMatchObject({ genreId: '878', sort: 'title' })
    expect(discoverMovies).not.toHaveBeenCalled()
  })
})
