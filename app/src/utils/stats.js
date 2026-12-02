// AI-assisted - see AI-USAGE.md #15
// Pure helpers that turn saved movies and reviews into chart-ready arrays for the
// "My stats" page (Recharts). Keeping them free of React makes them easy to test.
//
//   movies:  saved watchlist entries, { id, title, year, rating, genres: [names], ... }
//   reviews: the useReviews map, { [movieId]: { rating: 1-5, review: string } }
import { RATING_MAX, RATING_MIN } from './reviewValidation'

export const MAX_GENRE_BARS = 6
export const OTHER_LABEL = 'Other'

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function round1(value) {
  return Math.round(value * 10) / 10
}

function average(values) {
  if (values.length === 0) return null
  return round1(values.reduce((sum, value) => sum + value, 0) / values.length)
}

function validMovies(movies) {
  return Array.isArray(movies) ? movies.filter((movie) => movie && typeof movie === 'object') : []
}

// Every genre with how many saved movies list it, biggest first (ties A-Z).
function allGenreCounts(movies) {
  const counts = new Map()
  for (const movie of validMovies(movies)) {
    if (!Array.isArray(movie.genres)) continue
    // A movie counts once per genre, even if the genre is repeated in its list.
    for (const name of new Set(movie.genres)) {
      if (typeof name !== 'string' || name.trim() === '') continue
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

// Bar chart data: [{ name, count }]. When there are more than `maxBars` genres the
// smallest ones are merged into one "Other" bar so the chart stays readable.
export function genreCounts(movies, maxBars = MAX_GENRE_BARS) {
  const all = allGenreCounts(movies)
  if (all.length <= maxBars) return all

  const kept = all.slice(0, maxBars - 1)
  const other = all.slice(maxBars - 1).reduce((sum, genre) => sum + genre.count, 0)
  return [...kept, { name: OTHER_LABEL, count: other }]
}

// Movies per release decade, oldest first, with the average TMDB rating (out of 10,
// one decimal, or null when none of that decade's movies has a rating).
// Movies without a usable year are skipped.
export function decadeCounts(movies) {
  const decades = new Map()
  for (const movie of validMovies(movies)) {
    const year = toNumber(movie.year)
    if (year === null) continue

    const decade = Math.floor(year / 10) * 10
    const entry = decades.get(decade) ?? { count: 0, ratings: [] }
    entry.count += 1
    const rating = toNumber(movie.rating)
    if (rating !== null) entry.ratings.push(rating)
    decades.set(decade, entry)
  }

  return [...decades.entries()]
    .sort(([a], [b]) => a - b)
    .map(([decade, { count, ratings }]) => ({
      decade,
      label: `${decade}s`,
      count,
      averageRating: average(ratings),
    }))
}

// Histogram of review ratings: always one entry per rating from 1 to 5, zeros included.
export function ratingCounts(reviews) {
  const counts = new Map()
  if (reviews && typeof reviews === 'object') {
    for (const entry of Object.values(reviews)) {
      const rating = toNumber(entry?.rating)
      if (rating === null || !Number.isInteger(rating)) continue
      if (rating < RATING_MIN || rating > RATING_MAX) continue
      counts.set(rating, (counts.get(rating) ?? 0) + 1)
    }
  }

  const result = []
  for (let rating = RATING_MIN; rating <= RATING_MAX; rating += 1) {
    result.push({ rating, count: counts.get(rating) ?? 0 })
  }
  return result
}

// Headline numbers for the summary tiles at the top of the page.
export function summarize(movies, reviews) {
  const ratings = ratingCounts(reviews)
  const reviewCount = ratings.reduce((sum, { count }) => sum + count, 0)
  const ratingTotal = ratings.reduce((sum, { rating, count }) => sum + rating * count, 0)

  return {
    savedCount: validMovies(movies).length,
    reviewCount,
    averageReview: reviewCount === 0 ? null : round1(ratingTotal / reviewCount),
    topGenre: allGenreCounts(movies)[0]?.name ?? null,
  }
}
