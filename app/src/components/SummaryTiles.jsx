// AI-assisted - see AI-USAGE.md #17
import { summarize } from '../utils/stats'
import './SummaryTiles.css'

// The headline numbers at the top of the My Stats page.
// summarize() does the math; this component only displays it.
function SummaryTiles({ movies = [], reviews = {} }) {
  const { savedCount, reviewCount, averageReview, topGenre } = summarize(movies, reviews)

  const tiles = [
    { id: 'saved', label: 'Saved movies', value: savedCount },
    { id: 'reviews', label: 'Reviews written', value: reviewCount },
    {
      id: 'average',
      label: 'Average review',
      value: averageReview === null ? 'None yet' : `${averageReview} / 5`,
    },
    { id: 'genre', label: 'Top genre', value: topGenre ?? 'None yet' },
  ]

  return (
    <dl className="summary-tiles" aria-label="Summary">
      {tiles.map((tile) => (
        <div key={tile.id} className="summary-tile">
          <dt>{tile.label}</dt>
          <dd>{tile.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default SummaryTiles