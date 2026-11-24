// AI-assisted
import { useRef, useState } from 'react'
import {
  RATING_MAX,
  REVIEW_MAX_LENGTH,
  validateReview,
} from '../utils/reviewValidation'
import './ReviewForm.css'
function ReviewForm({ movieId, savedReview = null, onSave }) {
  const [rating, setRating] = useState(savedReview ? String(savedReview.rating) : '')
  const [review, setReview] = useState(savedReview ? savedReview.review : '')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const ratingRef = useRef(null)
  const reviewRef = useRef(null)

  const isUpdate = savedReview !== null

  function handleRatingChange(event) {
    setRating(event.target.value)
    setMessage('')
    setErrors((current) => ({ ...current, rating: '', form: '' }))
  }

  function handleReviewChange(event) {
    setReview(event.target.value)
    setMessage('')
    setErrors((current) => ({ ...current, review: '', form: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    const problems = validateReview({ rating, review })
    setErrors(problems)

    if (problems.rating) {
      ratingRef.current.focus()
      return
    }

    if (problems.review) {
      reviewRef.current.focus()
      return
    }

    const cleanReview = review.trim()
    const saved = onSave(movieId, { rating: Number(rating), review: cleanReview })

    if (!saved) {
      setErrors({
        form: 'Your review could not be saved. Check that your browser allows this site to store data, then try again.',
      })
      return
    }

    setReview(cleanReview)
    setMessage(isUpdate ? 'Review updated.' : 'Review saved.')
  }

  return (
    <section className="review-section" aria-labelledby="review-heading">
      <h2 id="review-heading">Your Rating and Review</h2>

   
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="rating">Your Rating</label>

          <select
            id="rating"
            name="rating"
            ref={ratingRef}
            value={rating}
            onChange={handleRatingChange}
            required
            aria-invalid={errors.rating ? 'true' : undefined}
            aria-describedby={errors.rating ? 'rating-error' : undefined}
          >
            <option value="">Choose a rating</option>
            <option value="1">1 / 5</option>
            <option value="2">2 / 5</option>
            <option value="3">3 / 5</option>
            <option value="4">4 / 5</option>
            <option value="5">5 / 5</option>
          </select>

          {errors.rating && (
            <p id="rating-error" className="field-error" role="alert">
              {errors.rating}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="review">Your Review</label>

          <textarea
            id="review"
            name="review"
            ref={reviewRef}
            rows={6}
            maxLength={REVIEW_MAX_LENGTH}
            placeholder="Write your thoughts about the movie..."
            value={review}
            onChange={handleReviewChange}
            aria-invalid={errors.review ? 'true' : undefined}
            aria-describedby={errors.review ? 'review-hint review-error' : 'review-hint'}
          />

          <p id="review-hint" className="field-hint">
            {`Optional. Up to ${REVIEW_MAX_LENGTH} characters.`}
          </p>

          {errors.review && (
            <p id="review-error" className="field-error" role="alert">
              {errors.review}
            </p>
          )}
        </div>

        <button type="submit">{isUpdate ? 'Update Review' : 'Save Review'}</button>

        {errors.form && (
          <p className="field-error" role="alert">
            {errors.form}
          </p>
        )}

        <p role="status">{message}</p>
      </form>
    </section>
  )
}

export default ReviewForm