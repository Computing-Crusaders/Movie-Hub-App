// AI-assisted - see AI-USAGE.md #16
import {
  Bar,
  Line,
  ComposedChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
  XAxis,
  YAxis,
} from 'recharts'
import { decadeCounts } from '../utils/stats'

const INITIAL_SIZE = { width: 600, height: 300 }

function DecadeChart({ movies = [] }) {
  const data = decadeCounts(movies)

  return (
    <section className="stats-card" aria-labelledby="decade-chart-heading">
      <h3 id="decade-chart-heading">Saved movies by decade</h3>

      {data.length === 0 ? (
        <p className="stats-placeholder">
          No decade data yet.
        </p>
      ) : (
        <div className="stats-chart">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={INITIAL_SIZE}
          >
            <ComposedChart
              data={data}
              accessibilityLayer
              margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#444"
              />
              <XAxis
                dataKey="label"
                stroke="#ccc"
              />

              <YAxis
                yAxisId="movies"
                allowDecimals={false}
                stroke="#ccc"
              />

              <YAxis
                yAxisId="rating"
                orientation="right"
                domain={[0, 10]}
                stroke="#fbbf24"
              />

              <Tooltip
                contentStyle={{
                  background: '#16171d',
                  border: '1px solid #555',
                }}
                labelStyle={{ color: '#fff' }}
                itemStyle={{ color: '#fff' }}
              />

              <Legend />

              <Bar
                yAxisId="movies"
                dataKey="count"
                name="Saved movies"
                fill="#c084fc"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />

              <Line
                yAxisId="rating"
                type="monotone"
                dataKey="averageRating"
                name="Average TMDB rating"
                stroke="#fbbf24"
                strokeWidth={3}
                dot={{ r: 4 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

export default DecadeChart





