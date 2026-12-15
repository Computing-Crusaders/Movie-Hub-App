// AI-assisted - see AI-USAGE.md #15
// Placeholder so the /stats page layout is in place. Replace the body with a Recharts
// histogram built from ratingCounts(reviews) (see src/utils/stats.js and GenreChart.jsx).
import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ratingCounts } from '../utils/stats'

const BAR_COLOUR = '#a78bfa'
const TEXT_COLOUR = '#e5e5e5'

const EMPTY_MESSAGE = "No reviews yet. Write one on a movie's page."

function RatingsChart({ reviews }) {
  const data = ratingCounts(reviews)
  const total = data.reduce((sum, entry) => sum + entry.count, 0)

  return (
    <section className="stats-card" aria-labelledby="ratings-chart-heading">
      <h3 id="ratings-chart-heading">Your review ratings</h3>

      {total === 0 ? (
        <p className="stats-placeholder">{EMPTY_MESSAGE}</p>
      ) : (
        <>
          <div className="stats-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 320, height: 220 }}
            >
              <BarChart
                data={data}
                accessibilityLayer
                margin={{ top: 20, right: 8, bottom: 24, left: 0 }}
              >
                <XAxis
                  dataKey="rating"
                  tick={{ fill: TEXT_COLOUR }}
                  stroke={TEXT_COLOUR}
                  label={{
                    value: 'Rating (stars)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: TEXT_COLOUR,
                  }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: TEXT_COLOUR }}
                  stroke={TEXT_COLOUR}
                  label={{
                    value: 'Reviews',
                    angle: -90,
                    position: 'insideLeft',
                    fill: TEXT_COLOUR,
                  }}
                />
                <Tooltip />
                <Bar dataKey="count" name="Reviews" fill={BAR_COLOUR}>
                  <LabelList dataKey="count" position="top" fill={TEXT_COLOUR} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="ratings-chart-sr-only">
            <table>
              <caption>Number of reviews by star rating</caption>
              <thead>
                <tr>
                  <th scope="col">Rating</th>
                  <th scope="col">Reviews</th>
                </tr>
              </thead>
              <tbody>
                {data.map(({ rating, count }) => (
                  <tr key={rating}>
                    <th scope="row">
                      {rating} {rating === 1 ? 'star' : 'stars'}
                    </th>
                    <td>{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}

export default RatingsChart
