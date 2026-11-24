// AI-assisted - see AI-USAGE.md
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { reviewsStorageKey, useReviews } from './useReviews'

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('useReviews', () => {
  it('starts empty and saves a review under the guest key', () => {
    const { result } = renderHook(() => useReviews(null))
    expect(result.current[0]).toEqual({})

    let ok
    act(() => {
      ok = result.current[1](550, { rating: '4', review: '  Loved it  ' })
    })

    expect(ok).toBe(true)
    expect(result.current[0][550]).toEqual({ rating: 4, review: 'Loved it' })
    expect(JSON.parse(localStorage.getItem('moviehub-reviews-guest'))).toEqual({
      550: { rating: 4, review: 'Loved it' },
    })
  })

  it('replaces a review when the same movie is saved again', () => {
    const { result } = renderHook(() => useReviews(null))
    act(() => result.current[1](550, { rating: 2, review: 'Meh' }))
    act(() => result.current[1](550, { rating: 5, review: 'Better on rewatch' }))

    expect(result.current[0][550]).toEqual({ rating: 5, review: 'Better on rewatch' })
  })

  it('keeps reviews for different users separate', () => {
    const guest = renderHook(() => useReviews(null))
    act(() => guest.result.current[1](1, { rating: 3, review: 'guest review' }))

    const user = renderHook(() => useReviews(7))
    expect(user.result.current[0]).toEqual({})
    act(() => user.result.current[1](1, { rating: 5, review: 'user review' }))

    expect(localStorage.getItem(reviewsStorageKey(7))).toContain('user review')
    expect(localStorage.getItem(reviewsStorageKey(null))).toContain('guest review')
  })

  it('switches to the new owner’s reviews when the user changes', () => {
    localStorage.setItem(reviewsStorageKey(7), JSON.stringify({ 1: { rating: 5, review: 'mine' } }))
    const { result, rerender } = renderHook(({ id }) => useReviews(id), {
      initialProps: { id: null },
    })
    expect(result.current[0]).toEqual({})

    rerender({ id: 7 })
    expect(result.current[0][1]).toEqual({ rating: 5, review: 'mine' })

    rerender({ id: null })
    expect(result.current[0]).toEqual({})
  })

  it('does not crash on corrupted or wrongly shaped storage', () => {
    localStorage.setItem(reviewsStorageKey(null), 'not json')
    expect(renderHook(() => useReviews(null)).result.current[0]).toEqual({})

    localStorage.setItem(reviewsStorageKey(null), JSON.stringify([1, 2]))
    expect(renderHook(() => useReviews(null)).result.current[0]).toEqual({})
  })

  it('drops stored entries that fail validation and keeps good ones', () => {
    localStorage.setItem(
      reviewsStorageKey(null),
      JSON.stringify({
        1: { rating: 9, review: 'bad rating' },
        2: { rating: 3, review: 'fine' },
        3: 'nonsense',
      })
    )
    const { result } = renderHook(() => useReviews(null))
    expect(result.current[0]).toEqual({ 2: { rating: 3, review: 'fine' } })
  })

  it('refuses invalid input and reports failure when storage is blocked', () => {
    const { result } = renderHook(() => useReviews(null))

    let ok
    act(() => {
      ok = result.current[1](1, { rating: 0, review: '' })
    })
    expect(ok).toBe(false)

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    act(() => {
      ok = result.current[1](1, { rating: 4, review: 'ok' })
    })
    expect(ok).toBe(false)
    expect(result.current[0]).toEqual({})
  })
})
