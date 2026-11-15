// AI-assisted - see AI-USAGE.md #2
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useMovieDetails } from './useMovieDetails.js'
import { getMovieDetails } from '../services/movieService.js'

vi.mock('../services/movieService.js', () => ({ getMovieDetails: vi.fn() }))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useMovieDetails', () => {
  it('does nothing without an id', () => {
    const { result } = renderHook(() => useMovieDetails(null))
    expect(result.current).toBeNull()
    expect(getMovieDetails).not.toHaveBeenCalled()
  })

  it('returns details once loaded', async () => {
    getMovieDetails.mockResolvedValue({ id: 5, runtime: 120 })
    const { result } = renderHook(() => useMovieDetails(5))
    await waitFor(() => expect(result.current).toEqual({ id: 5, runtime: 120 }))
  })

  it('stays null when the request fails', async () => {
    getMovieDetails.mockRejectedValue(new Error('nope'))
    const { result } = renderHook(() => useMovieDetails(5))
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(result.current).toBeNull()
  })

  it('does not show details of a previous movie', async () => {
    getMovieDetails.mockResolvedValue({ id: 5, runtime: 120 })
    const { result, rerender } = renderHook(({ id }) => useMovieDetails(id), {
      initialProps: { id: 5 },
    })
    await waitFor(() => expect(result.current).not.toBeNull())
    getMovieDetails.mockReturnValue(new Promise(() => {}))
    rerender({ id: 6 })
    expect(result.current).toBeNull()
  })
})
