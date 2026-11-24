// AI-assisted - see AI-USAGE.md #2
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as client from '../api/tmdbClient.js'
import { genresToMap, getGenreMap, getGenres, resetGenreCache } from './genreService.js'
import { discoverMovies, getMovieDetails, getPopularMovies, searchMovies } from './movieService.js'
import { discoverSortFor, sortMovies } from './sortOptions.js'

const genrePayload = { genres: [{ id: 18, name: 'Drama' }] }

let requestMock

beforeEach(() => {
  resetGenreCache()
  requestMock = vi.spyOn(client, 'tmdbRequest')
})

afterEach(() => {
  vi.restoreAllMocks()
})

function answer(routes) {
  requestMock.mockImplementation(async (path) => {
    if (!(path in routes)) throw new Error(`unexpected path ${path}`)
    return routes[path]
  })
}

describe('genreService', () => {
  it('builds an id -> name map', () => {
    expect(genresToMap(genrePayload).get(18)).toBe('Drama')
    expect(genresToMap(undefined).size).toBe(0)
  })

  it('fetches once and caches the result', async () => {
    answer({ '/genre/movie/list': genrePayload })
    await getGenreMap()
    await getGenreMap()
    expect(requestMock).toHaveBeenCalledTimes(1)
  })

  it('does not cache failures, so a later call retries', async () => {
    requestMock.mockRejectedValueOnce(new Error('boom'))
    await expect(getGenreMap()).rejects.toThrow('boom')
    answer({ '/genre/movie/list': genrePayload })
    expect((await getGenreMap()).get(18)).toBe('Drama')
  })
})

describe('movieService', () => {
  it('returns popular movies with genre names resolved', async () => {
    answer({
      '/genre/movie/list': genrePayload,
      '/movie/popular': { results: [{ id: 1, title: 'A', genre_ids: [18], poster_path: '/a.jpg' }] },
    })
    const movies = await getPopularMovies()
    expect(movies).toHaveLength(1)
    expect(movies[0]).toMatchObject({ id: 1, genres: ['Drama'] })
    expect(movies[0].poster).toContain('/a.jpg')
  })

  it('passes the abort signal to every request', async () => {
    answer({ '/genre/movie/list': genrePayload, '/movie/popular': { results: [] } })
    const controller = new AbortController()
    await getPopularMovies({ signal: controller.signal })
    for (const call of requestMock.mock.calls) {
      expect(call[1].signal).toBe(controller.signal)
    }
  })

  it('searches with a trimmed query, and skips the network for a blank one', async () => {
    answer({ '/genre/movie/list': genrePayload, '/search/movie': { results: [] } })
    await searchMovies('  dune  ')
    const searchCall = requestMock.mock.calls.find((call) => call[0] === '/search/movie')
    expect(searchCall[1].params.query).toBe('dune')

    requestMock.mockClear()
    expect(await searchMovies('   ')).toEqual([])
    expect(requestMock).not.toHaveBeenCalled()
  })

  it('maps a single movie detail', async () => {
    answer({ '/movie/7': { id: 7, title: 'G', runtime: 100, genres: [{ id: 1, name: 'X' }] } })
    expect(await getMovieDetails(7)).toMatchObject({ id: 7, runtime: 100, genres: ['X'] })
  })
})

// AI-assisted - see AI-USAGE.md #7
describe('genre list', () => {
  it('returns genres as { id, name } in TMDB order', async () => {
    answer({ '/genre/movie/list': { genres: [{ id: 28, name: 'Action' }, { id: 18, name: 'Drama' }] } })
    expect(await getGenres()).toEqual([
      { id: 28, name: 'Action' },
      { id: 18, name: 'Drama' },
    ])
  })
})

describe('discoverMovies', () => {
  it('asks TMDB to filter by genre and sort', async () => {
    answer({ '/genre/movie/list': genrePayload, '/discover/movie': { results: [{ id: 1, title: 'A', genre_ids: [18] }] } })
    const movies = await discoverMovies({ genreId: '18', sort: 'rating' })
    const call = requestMock.mock.calls.find((c) => c[0] === '/discover/movie')
    expect(call[1].params).toMatchObject({
      with_genres: '18',
      sort_by: 'vote_average.desc',
      'vote_count.gte': 200,
    })
    expect(movies[0].genres).toEqual(['Drama'])
  })

  it('does not return unreleased titles when sorting by newest', async () => {
    answer({ '/genre/movie/list': genrePayload, '/discover/movie': { results: [] } })
    await discoverMovies({ sort: 'newest' })
    const call = requestMock.mock.calls.find((c) => c[0] === '/discover/movie')
    expect(call[1].params.sort_by).toBe('primary_release_date.desc')
    expect(call[1].params['primary_release_date.lte']).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('searchMovies with genre and sort', () => {
  const results = [
    { id: 1, title: 'Zed', genre_ids: [18], vote_average: 5, release_date: '2001-01-01' },
    { id: 2, title: 'Alpha', genre_ids: [18], vote_average: 9, release_date: '2020-05-05' },
    { id: 3, title: 'Mid', genre_ids: [99], vote_average: 7, release_date: '2010-03-03' },
  ]

  it('keeps only the chosen genre', async () => {
    answer({ '/genre/movie/list': genrePayload, '/search/movie': { results } })
    const movies = await searchMovies('x', { genreId: '18' })
    expect(movies.map((m) => m.title)).toEqual(['Zed', 'Alpha'])
  })

  it('sorts the results in the browser', async () => {
    answer({ '/genre/movie/list': genrePayload, '/search/movie': { results } })
    expect((await searchMovies('x', { sort: 'title' })).map((m) => m.title)).toEqual(['Alpha', 'Mid', 'Zed'])
    expect((await searchMovies('x', { sort: 'rating' })).map((m) => m.title)).toEqual(['Alpha', 'Mid', 'Zed'])
    expect((await searchMovies('x', { sort: 'newest' })).map((m) => m.title)).toEqual(['Alpha', 'Mid', 'Zed'])
  })
})

describe('sortOptions', () => {
  it('falls back to popularity for an unknown sort', () => {
    expect(discoverSortFor('nonsense')).toBe('popularity.desc')
  })

  it('does not change the original array and keeps default order', () => {
    const list = [{ title: 'B' }, { title: 'A' }]
    expect(sortMovies(list, 'title').map((m) => m.title)).toEqual(['A', 'B'])
    expect(list.map((m) => m.title)).toEqual(['B', 'A'])
    expect(sortMovies(list, 'default').map((m) => m.title)).toEqual(['B', 'A'])
  })
})
