// AI-assisted - see AI-USAGE.md #4
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useWatchlist } from './useWatchlist'

const movie = {
  id: 1,
  title: 'Dune',
}

beforeEach(() => {
  localStorage.clear()
})

describe('useWatchlist', () => {
  it('saves movies after adding them', () => {
    const { result } = renderHook(() =>
      useWatchlist(null, false)
    )

    act(() => {
      result.current[1]([movie])
    })

    expect(result.current[0]).toEqual([movie])
    expect(
      JSON.parse(localStorage.getItem('moviehub-watchlist'))
    ).toEqual([movie])
  })

  it('restores saved movies after remounting', () => {
    localStorage.setItem(
      'moviehub-watchlist',
      JSON.stringify([movie])
    )

    const { result } = renderHook(() =>
      useWatchlist(null, false)
    )

    expect(result.current[0]).toEqual([movie])
  })

  it('keeps different users watchlists separate', () => {
    const { result, rerender } = renderHook(
      ({ userId }) => useWatchlist(userId, false),
      { initialProps: { userId: 'user-1' } }
    )

    act(() => {
      result.current[1]([movie])
    })

    rerender({ userId: 'user-2' })

    expect(result.current[0]).toEqual([])

    rerender({ userId: 'user-1' })

    expect(result.current[0]).toEqual([movie])
  })
})
