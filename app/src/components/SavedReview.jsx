// AI-assisted
import { RATING_MAX } from '../utils/reviewValidation'
import './SavedReview.css'

function SavedReview({ review }) {
  if (!review) return null

  return (
    <section className="saved-review" aria-labelledby="saved-review-heading">
      <h2 id="saved-review-heading">Your Saved Review</h2>
      <p className="saved-review-rating">
        {`Your rating: ${review.rating}/${RATING_MAX}`}{' '}
        <span aria-hidden="true">
          {String.fromCharCode(9733).repeat(review.rating)}
          {String.fromCharCode(9734).repeat(RATING_MAX - review.rating)}
        </span>
      </p>
      <p className="saved-review-text">
        {review.review || 'You did not write a review for this movie.'}
      </p>
    </section>
  )
}

export default SavedReview
