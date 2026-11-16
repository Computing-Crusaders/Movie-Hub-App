// AI-assisted - see AI-USAGE.md #1
import { DatabaseSync } from 'node:sqlite'

// Opens a SQLite database (':memory:' for tests) and makes sure the tables exist.
export function openDatabase(path = ':memory:') {
  const db = new DatabaseSync(path)

  db.exec('PRAGMA foreign_keys = ON')

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- Only a SHA-256 hash of the session token is stored, never the token itself.
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- movie_id is the TMDB movie ID. One review per user per movie.
    CREATE TABLE IF NOT EXISTS reviews (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      movie_id   INTEGER NOT NULL,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      text       TEXT NOT NULL DEFAULT '' CHECK (length(text) <= 500),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (movie_id, user_id)
    );

    CREATE INDEX IF NOT EXISTS idx_reviews_movie ON reviews(movie_id);
  `)

  return db
}
