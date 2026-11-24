// AI-assisted - see AI-USAGE.md
import { describe, expect, it } from 'vitest'
import {
  RATING_MAX,
  RATING_MIN,
  REVIEW_MAX_LENGTH,
  isValidReview,
  validateReview,
} from './reviewValidation'

describe('validateReview', () => {
  it('accepts every whole rating from 1 to 5 with or without text', () => {
    for (let rating = RATING_MIN; rating <= RATING_MAX; rating += 1) {
      expect(validateReview({ rating, review: '' })).toEqual({})
      expect(validateReview({ rating: String(rating), review: 'Great' })).toEqual({})
    }
  })

  it('requires a rating', () => {
    expect(validateReview({ rating: '', review: 'text' }).rating).toBe('Please select a rating.')
    expect(validateReview({}).rating).toBe('Please select a rating.')
    expect(validateReview().rating).toBe('Please select a rating.')
  })

  it('rejects ratings outside 1 to 5 and non-whole numbers', () => {
    for (const rating of ['0', '6', '-1', '2.5', 'abc']) {
      expect(validateReview({ rating }).rating).toMatch(/whole number from 1 to 5/)
    }
  })

  it('allows exactly the maximum review length but not one more', () => {
    expect(validateReview({ rating: 3, review: 'a'.repeat(REVIEW_MAX_LENGTH) })).toEqual({})
    expect(validateReview({ rating: 3, review: 'a'.repeat(REVIEW_MAX_LENGTH + 1) }).review).toMatch(
      /500 characters or fewer/
    )
  })

  it('ignores surrounding whitespace when checking the length', () => {
    const padded = `  ${'a'.repeat(REVIEW_MAX_LENGTH)}  `
    expect(validateReview({ rating: 3, review: padded })).toEqual({})
  })
})

describe('isValidReview', () => {
  it('is true only when there are no errors', () => {
    expect(isValidReview({ rating: 4, review: 'ok' })).toBe(true)
    expect(isValidReview({ rating: 9, review: 'ok' })).toBe(false)
  })
})
