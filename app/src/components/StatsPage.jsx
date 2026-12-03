// AI-assisted - see AI-USAGE.md #15
import { useAuth } from '../hooks/useAuth'
import { useReviews } from '../hooks/useReviews'
import DecadeChart from './DecadeChart'
import GenreChart from './GenreChart'
import RatingsChart from './RatingsChart'
import SummaryTiles from './SummaryTiles'
import './StatsPage.css'

// The "My stats" page (/stats): charts built with Recharts from the saved watchlist
// (passed in, like the Watchlist page) and this user's reviews.
// Each chart lives in its own file, and the helpers that shape the data are in
// src/utils/stats.js.
function StatsPage({ movies = [] }) {
  const { user, loading } = useAuth()
  const [reviews] = useReviews(user?.id)

  return (
    <section id="stats" aria-labelledby="stats-heading">
      <section className="hero">
        <h2 id="stats-heading">My Stats</h2>
        <p>A quick look at the movies you have saved and reviewed.</p>
      </section>

      {loading ? (
        <p className="empty-state" role="status">Loading your stats...</p>
      ) : (
        <div className="stats-content">
          <SummaryTiles movies={movies} reviews={reviews} />

          <div className="stats-grid">
            <GenreChart movies={movies} />
            <DecadeChart movies={movies} />
            <RatingsChart reviews={reviews} />
          </div>
        </div>
      )}
    </section>
  )
}

export default StatsPage
