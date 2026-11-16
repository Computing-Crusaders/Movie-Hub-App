// AI-assisted - see AI-USAGE.md #1
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePreferences } from './usePreferences.js'

const sample = { genres: ['Drama'], minimumRating: '7', releasePeriod: 'Any' }

describe('usePreferences', () => {
  it('starts with null when nothing is saved', () => {
    const { result } = renderHook(() => usePreferences(1))

    expect(result.current[0]).toBeNull()
  })

  it('saves preferences under the user ID and reads them back', () => {
    const { result, unmount } = renderHook(() => usePreferences(1))

    act(() => result.current[1](sample))

    expect(result.current[0]).toEqual(sample)
    expect(JSON.parse(localStorage.getItem('moviehub-preferences:1'))).toEqual(sample)

    unmount()
    const again = renderHook(() => usePreferences(1))
    expect(again.result.current[0]).toEqual(sample)
  })

  it('keeps each user\'s preferences separate', () => {
    localStorage.setItem('moviehub-preferences:1', JSON.stringify(sample))

    const { result, rerender } = renderHook(({ id }) => usePreferences(id), {
      initialProps: { id: 1 },
    })
    expect(result.current[0]).toEqual(sample)

    rerender({ id: 2 })
    expect(result.current[0]).toBeNull()
  })

  it('does nothing when nobody is logged in', () => {
    const { result } = renderHook(() => usePreferences(undefined))

    act(() => result.current[1](sample))

    expect(result.current[0]).toBeNull()
    expect(localStorage.length).toBe(0)
  })

  it('ignores corrupted saved data', () => {
    localStorage.setItem('moviehub-preferences:1', '{not json')

    const { result } = renderHook(() => usePreferences(1))

    expect(result.current[0]).toBeNull()
  })
})
