// AI-assisted - see AI-USAGE.md #3, #6
import { Link, useParams } from 'react-router-dom'
import MovieDetail from './MovieDetail'
import { useAuth } from '../hooks/useAuth'
import { useMovieById } from '../hooks/useMovieById'
import { useReviews } from '../hooks/useReviews'

function MovieDetailPage({ onAdd, onRemove, isSaved }) {
  const { id } = useParams()
  const { status, movie, error, retry } = useMovieById(id)
  const { user, loading: authLoading } = useAuth()
  const [reviews, saveReview] = useReviews(user?.id)

  if (status === 'loading') {
    return <p className="empty-state" role="status">Loading movie...</p>
  }

  if (status === 'error') {
    return (
      <section className="empty-state" role="alert">
        <h1>Couldn't load this movie</h1>
        <p>{error.message}</p>
        <button type="button" onClick={retry}>Try again</button>
        <p>
          <Link to="/" className="back-link">← Back to Movies</Link>
        </p>
      </section>
    )
  }

  return (
    <MovieDetail
      key={`${user?.id ?? 'guest'}-${movie.id}`}
      movie={movie}
      onAdd={onAdd}
      onRemove={onRemove}
      isSaved={isSaved(movie.id)}
      savedReview={reviews[movie.id] ?? null}
      onSaveReview={saveReview}
      reviewsLoading={authLoading}
    />
  )
}

export default MovieDetailPage