// AI-assisted - see AI-USAGE.md #2
import { describe, expect, it } from 'vitest'
import {
  POSTER_PLACEHOLDER,
  genreNamesFor,
  mapMovie,
  mapMovieList,
  posterUrl,
  yearFromDate,
} from './tmdbMapper.js'

const genreMap = new Map([
  [18, 'Drama'],
  [878, 'Science Fiction'],
])

describe('posterUrl / yearFromDate', () => {
  it('builds a full image URL, or null without a poster', () => {
    expect(posterUrl('/abc.jpg')).toBe('https://image.tmdb.org/t/p/w500/abc.jpg')
    expect(posterUrl('/abc.jpg', 'w185')).toBe('https://image.tmdb.org/t/p/w185/abc.jpg')
    expect(posterUrl(null)).toBeNull()
  })

  it('reads the year and tolerates missing or empty dates', () => {
    expect(yearFromDate('2014-11-07')).toBe(2014)
    expect(yearFromDate('')).toBeNull()
    expect(yearFromDate(undefined)).toBeNull()
  })
})

describe('genreNamesFor', () => {
  it('uses names from detail responses', () => {
    expect(genreNamesFor({ genres: [{ id: 18, name: 'Drama' }] })).toEqual(['Drama'])
  })

  it('looks up genre_ids in the map and drops unknown ids', () => {
    expect(genreNamesFor({ genre_ids: [878, 18, 999] }, genreMap)).toEqual(['Science Fiction', 'Drama'])
  })

  it('returns an empty list when neither field exists', () => {
    expect(genreNamesFor({})).toEqual([])
  })
})

describe('mapMovie', () => {
  it('maps a list result to the MovieHub shape', () => {
    const movie = mapMovie(
      {
        id: 157336,
        title: 'Interstellar',
        poster_path: '/p.jpg',
        release_date: '2014-11-05',
        vote_average: 8.4567,
        popularity: 92.345,
        overview: 'Space.',
        genre_ids: [878, 18],
      },
      genreMap,
    )
    expect(movie).toEqual({
      id: 157336,
      title: 'Interstellar',
      poster: 'https://image.tmdb.org/t/p/w500/p.jpg',
      year: 2014,
      releaseDate: '2014-11-05',
      rating: 8.5,
      popularity: 92.3,
      runtime: null,
      genres: ['Science Fiction', 'Drama'],
      overview: 'Space.',
    })
  })

  it('maps a detail result including runtime', () => {
    const movie = mapMovie({ id: 1, title: 'A', runtime: 169, genres: [{ id: 18, name: 'Drama' }] })
    expect(movie.runtime).toBe(169)
    expect(movie.genres).toEqual(['Drama'])
  })

  it('uses an inline placeholder image when TMDB has no poster', () => {
    expect(POSTER_PLACEHOLDER.startsWith('data:image/svg+xml,')).toBe(true)
  })

  it('survives missing poster, date, overview and rating', () => {
    const movie = mapMovie({ id: 2, title: '', original_title: 'Original' })
    expect(movie).toMatchObject({
      title: 'Original',
      poster: POSTER_PLACEHOLDER,
      year: null,
      releaseDate: '',
      rating: 0,
      runtime: null,
      genres: [],
      overview: '',
    })
  })

  it('treats a runtime of 0 as unknown', () => {
    expect(mapMovie({ id: 3, title: 'B', runtime: 0 }).runtime).toBeNull()
  })
})

describe('mapMovieList', () => {
  it('maps results and skips entries without a numeric id', () => {
    const list = mapMovieList({ results: [{ id: 1, title: 'A' }, { title: 'no id' }, null] })
    expect(list.map((m) => m.id)).toEqual([1])
  })

  it('returns an empty list for a missing or malformed payload', () => {
    expect(mapMovieList(undefined)).toEqual([])
    expect(mapMovieList({})).toEqual([])
  })
})
