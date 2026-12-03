// AI-assisted - see AI-USAGE.md #15
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { genreCounts, OTHER_LABEL } from '../utils/stats'

// Size used for the first render, before ResponsiveContainer has measured its parent
// (and in jsdom tests, which have no ResizeObserver, so Recharts keeps this size).
const INITIAL_SIZE = { width: 600, height: 300 }

function GenreChart({ movies = [] }) {
  const data = genreCounts(movies)

  return (
    <section className="stats-card" aria-labelledby="genre-chart-heading">
      <h3 id="genre-chart-heading">Saved movies by genre</h3>

      {data.length === 0 ? (
        <p className="stats-placeholder">
          No genre data yet. Save a movie and its genres will show up here.
        </p>
      ) : (
        <div className="stats-chart">
          <ResponsiveContainer width="100%" height="100%" initialDimension={INITIAL_SIZE}>
            <BarChart
              data={data}
              layout="vertical"
              accessibilityLayer
              margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#444" horizontal={false} />
              <XAxis type="number" allowDecimals={false} stroke="#ccc" />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                stroke="#ccc"
                tick={{ fill: '#eee' }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255, 255, 255, 0.08)' }}
                contentStyle={{ background: '#16171d', border: '1px solid #555' }}
                labelStyle={{ color: '#fff' }}
                itemStyle={{ color: '#fff' }}
              />
              <Bar
                dataKey="count"
                name="Movies"
                fill="#c084fc"
                radius={[0, 4, 4, 0]}
                isAnimationActive={false}
              >
                {/* The merged "Other" bar is grey so it is not mistaken for a real genre. */}
                {data.map((genre) => (
                  <Cell
                    key={genre.name}
                    fill={genre.name === OTHER_LABEL ? '#9ca3af' : '#c084fc'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

export default GenreChart
