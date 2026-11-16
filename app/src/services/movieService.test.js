// AI-assisted - see AI-USAGE.md #2
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as client from '../api/tmdbClient.js'
import { genresToMap, getGenreMap, resetGenreCache } from './genreService.js'
import { getMovieDetails, getPopularMovies, searchMovies } from './movieService.js'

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
