// AI-assisted - see AI-USAGE.md #1
import request from 'supertest'
import { beforeEach, describe, expect, it } from 'vitest'
import { bearer, createTestContext, registerUser } from './helpers.js'

let app
let alice
let bob

beforeEach(async () => {
  ;({ app } = createTestContext())
  alice = (await registerUser(app, 'alice')).body
  bob = (await registerUser(app, 'bobby')).body
})

function putReview(movieId, token, body) {
  return request(app).put(`/api/movies/${movieId}/reviews/me`).set(bearer(token)).send(body)
}

describe('reading reviews', () => {
  it('is public and returns an empty list when there are no reviews', async () => {
    const res = await request(app).get('/api/movies/603/reviews')

    expect(res.status).toBe(200)
    expect(res.body.reviews).toEqual([])
  })

  it('returns everyone\'s reviews for a movie, with usernames and no user IDs', async () => {
    await putReview(603, alice.token, { rating: 5, text: 'Great' })
    await putReview(603, bob.token, { rating: 3, text: 'Fine' })
    await putReview(999, bob.token, { rating: 1, text: 'Other movie' })

    const res = await request(app).get('/api/movies/603/reviews')

    expect(res.status).toBe(200)
    expect(res.body.reviews).toHaveLength(2)
    expect(res.body.reviews.map((r) => r.username).sort()).toEqual(['alice', 'bobby'])
    expect(res.body.reviews[0]).toMatchObject({ movieId: 603 })
    expect(res.body.reviews[0]).not.toHaveProperty('userId')
    expect(res.body.reviews[0]).not.toHaveProperty('user_id')
  })

  it('rejects an invalid movie ID', async () => {
    expect((await request(app).get('/api/movies/abc/reviews')).status).toBe(400)
    expect((await request(app).get('/api/movies/0/reviews')).status).toBe(400)
    expect((await request(app).get('/api/movies/-5/reviews')).status).toBe(400)
  })
})

describe('creating and updating your own review', () => {
  it('creates a review with a rating and text', async () => {
    const res = await putReview(603, alice.token, { rating: 4, text: 'Loved it' })

    expect(res.status).toBe(200)
    expect(res.body.review).toMatchObject({
      movieId: 603,
      username: 'alice',
      rating: 4,
      text: 'Loved it',
    })
  })

  it('allows a rating with no text', async () => {
    const res = await putReview(603, alice.token, { rating: 2 })

    expect(res.status).toBe(200)
    expect(res.body.review.text).toBe('')
  })

  it('updates instead of duplicating when the same user saves again', async () => {
    await putReview(603, alice.token, { rating: 2, text: 'Meh' })
    await putReview(603, alice.token, { rating: 5, text: 'Grew on me' })

    const res = await request(app).get('/api/movies/603/reviews')

    expect(res.body.reviews).toHaveLength(1)
    expect(res.body.reviews[0]).toMatchObject({ rating: 5, text: 'Grew on me' })
  })

  it('validates the rating is a whole number from 1 to 5', async () => {
    for (const rating of [0, 6, 3.5, '4', null, undefined]) {
      const res = await putReview(603, alice.token, { rating, text: 'x' })
      expect(res.status).toBe(400)
    }
    for (const rating of [1, 2, 3, 4, 5]) {
      const res = await putReview(603, alice.token, { rating })
      expect(res.status).toBe(200)
    }
  })

  it('limits review text to 500 characters', async () => {
    const tooLong = await putReview(603, alice.token, { rating: 3, text: 'a'.repeat(501) })
    const justRight = await putReview(603, alice.token, { rating: 3, text: 'a'.repeat(500) })
    const notAString = await putReview(603, alice.token, { rating: 3, text: 123 })

    expect(tooLong.status).toBe(400)
    expect(justRight.status).toBe(200)
    expect(notAString.status).toBe(400)
  })
})

describe('review permissions', () => {
  it('requires login to create a review', async () => {
    const noToken = await request(app).put('/api/movies/603/reviews/me').send({ rating: 3 })
    const badToken = await putReview(603, 'made-up-token', { rating: 3 })

    expect(noToken.status).toBe(401)
    expect(badToken.status).toBe(401)
  })

  it('requires login to delete a review', async () => {
    await putReview(603, alice.token, { rating: 3 })

    const res = await request(app).delete('/api/movies/603/reviews/me')
    expect(res.status).toBe(401)
    expect((await request(app).get('/api/movies/603/reviews')).body.reviews).toHaveLength(1)
  })

  it('lets a user delete their own review', async () => {
    await putReview(603, alice.token, { rating: 3 })

    const res = await request(app).delete('/api/movies/603/reviews/me').set(bearer(alice.token))

    expect(res.status).toBe(204)
    expect((await request(app).get('/api/movies/603/reviews')).body.reviews).toEqual([])
  })

  it('never lets one user change or delete another user\'s review', async () => {
    await putReview(603, alice.token, { rating: 5, text: 'Alice\'s review' })

    // Bob saving his own review must not overwrite Alice's.
    await putReview(603, bob.token, { rating: 1, text: 'Bob\'s review' })
    // Bob deleting "me" removes Bob's review, not Alice's.
    await request(app).delete('/api/movies/603/reviews/me').set(bearer(bob.token))

    const res = await request(app).get('/api/movies/603/reviews')

    expect(res.body.reviews).toHaveLength(1)
    expect(res.body.reviews[0]).toMatchObject({
      username: 'alice',
      rating: 5,
      text: 'Alice\'s review',
    })
  })

  it('returns 404 when deleting a review you never wrote', async () => {
    await putReview(603, alice.token, { rating: 5 })

    const res = await request(app).delete('/api/movies/603/reviews/me').set(bearer(bob.token))

    expect(res.status).toBe(404)
    expect((await request(app).get('/api/movies/603/reviews')).body.reviews).toHaveLength(1)
  })

  it('does not accept a user ID or username in the URL to act as someone else', async () => {
    await putReview(603, alice.token, { rating: 5 })

    const res = await request(app)
      .delete('/api/movies/603/reviews/alice')
      .set(bearer(bob.token))

    expect(res.status).toBe(404)
    expect((await request(app).get('/api/movies/603/reviews')).body.reviews).toHaveLength(1)
  })

  it('always saves the review under the user the token belongs to', async () => {
    const res = await putReview(603, bob.token, { rating: 2, username: 'alice', userId: alice.user.id })
    expect(res.body.review.username).toBe('bobby')
  })
})
