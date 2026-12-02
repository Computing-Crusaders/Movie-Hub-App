// AI-assisted - see AI-USAGE.md #15
import { describe, expect, it } from 'vitest'
import { decadeCounts, genreCounts, ratingCounts, summarize } from './stats'

const movies = [
  { id: 1, title: 'Dune', year: 2021, rating: 8, genres: ['Science Fiction', 'Adventure'] },
  { id: 2, title: 'Arrival', year: 2016, rating: 7.6, genres: ['Science Fiction', 'Drama'] },
  { id: 3, title: 'Parasite', year: 2019, rating: 8.5, genres: ['Drama', 'Thriller'] },
  { id: 4, title: 'Heat', year: 1995, rating: 7.9, genres: ['Crime', 'Drama'] },
]

describe('genreCounts', () => {
  it('counts each genre, biggest first, ties A-Z', () => {
    expect(genreCounts(movies, 10)).toEqual([
      { name: 'Drama', count: 3 },
      { name: 'Science Fiction', count: 2 },
      { name: 'Adventure', count: 1 },
      { name: 'Crime', count: 1 },
      { name: 'Thriller', count: 1 },
    ])
  })

  it('merges the smallest genres into one "Other" bar past the limit', () => {
    expect(genreCounts(movies, 3)).toEqual([
      { name: 'Drama', count: 3 },
      { name: 'Science Fiction', count: 2 },
      { name: 'Other', count: 3 },
    ])
  })

  it('counts a repeated genre on one movie only once', () => {
    expect(genreCounts([{ id: 1, genres: ['Drama', 'Drama'] }])).toEqual([
      { name: 'Drama', count: 1 },
    ])
  })

  it('ignores movies with missing or odd genre data', () => {
    const messy = [
      null,
      { id: 1 },
      { id: 2, genres: 'Drama' },
      { id: 3, genres: ['', 5, null, 'Comedy'] },
    ]
    expect(genreCounts(messy)).toEqual([{ name: 'Comedy', count: 1 }])
  })

  it('returns an empty array for no movies or bad input', () => {
    expect(genreCounts([])).toEqual([])
    expect(genreCounts(undefined)).toEqual([])
  })
})

describe('decadeCounts', () => {
  it('groups by decade, oldest first, with the average rating', () => {
    expect(decadeCounts(movies)).toEqual([
      { decade: 1990, label: '1990s', count: 1, averageRating: 7.9 },
      { decade: 2010, label: '2010s', count: 2, averageRating: 8.1 },
      { decade: 2020, label: '2020s', count: 1, averageRating: 8 },
    ])
  })

  it('skips movies without a usable year and tolerates missing ratings', () => {
    const result = decadeCounts([
      { id: 1, year: null, rating: 9 },
      { id: 2, year: '', rating: 9 },
      { id: 3, year: 'abc', rating: 9 },
      { id: 4, year: 1999, rating: null },
      { id: 5, year: '1994', rating: 6 },
    ])
    expect(result).toEqual([
      { decade: 1990, label: '1990s', count: 2, averageRating: 6 },
    ])
  })

  it('returns an empty array for no movies', () => {
    expect(decadeCounts([])).toEqual([])
    expect(decadeCounts(null)).toEqual([])
  })
})

describe('ratingCounts', () => {
  it('always returns ratings 1 to 5, with zeros', () => {
    expect(ratingCounts({})).toEqual([
      { rating: 1, count: 0 },
      { rating: 2, count: 0 },
      { rating: 3, count: 0 },
      { rating: 4, count: 0 },
      { rating: 5, count: 0 },
    ])
  })

  it('counts reviews per rating', () => {
    const reviews = {
      1: { rating: 5, review: '' },
      2: { rating: 5, review: 'Great' },
      3: { rating: 3, review: '' },
    }
    expect(ratingCounts(reviews).map(({ count }) => count)).toEqual([0, 0, 1, 0, 2])
  })

  it('ignores ratings that are out of range, fractional or missing', () => {
    const reviews = {
      1: { rating: 0 },
      2: { rating: 6 },
      3: { rating: 2.5 },
      4: {},
      5: null,
      6: { rating: 4 },
    }
    expect(ratingCounts(reviews).map(({ count }) => count)).toEqual([0, 0, 0, 1, 0])
  })

  it('handles missing input', () => {
    expect(ratingCounts(undefined)).toHaveLength(5)
    expect(ratingCounts(null).every(({ count }) => count === 0)).toBe(true)
  })
})

describe('summarize', () => {
  it('gives the headline numbers', () => {
    const reviews = {
      1: { rating: 5, review: '' },
      2: { rating: 4, review: '' },
      3: { rating: 4, review: '' },
    }
    expect(summarize(movies, reviews)).toEqual({
      savedCount: 4,
      reviewCount: 3,
      averageReview: 4.3,
      topGenre: 'Drama',
    })
  })

  it('uses null where there is nothing to average or no genre', () => {
    expect(summarize([], {})).toEqual({
      savedCount: 0,
      reviewCount: 0,
      averageReview: null,
      topGenre: null,
    })
  })

  it('counts saved movies even when they have no genres', () => {
    expect(summarize([{ id: 1 }, { id: 2 }], {}).savedCount).toBe(2)
  })
})
