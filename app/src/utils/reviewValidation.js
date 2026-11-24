// AI-assisted
export const RATING_MIN = 1
export const RATING_MAX = 5
export const REVIEW_MAX_LENGTH = 500

export function validateReview({ rating, review } = {}) {
  const errors = {}
  const ratingText = String(rating ?? '').trim()

  if (ratingText === '') {
    errors.rating = 'Please select a rating.'
  } else if (
    !/^\d+$/.test(ratingText) ||
    Number(ratingText) < RATING_MIN ||
    Number(ratingText) > RATING_MAX
  ) {
    errors.rating = `Rating must be a whole number from ${RATING_MIN} to ${RATING_MAX}.`
  }

  if (String(review ?? '').trim().length > REVIEW_MAX_LENGTH) {
    errors.review = `Review must be ${REVIEW_MAX_LENGTH} characters or fewer.`
  }

  return errors
}

export function isValidReview(entry) {
  return Object.keys(validateReview(entry)).length === 0
}
