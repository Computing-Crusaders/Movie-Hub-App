# MovieHub

MovieHub is a movie discovery and tracking web application developed for **CSCI 3230U Web Application Development**.

The project is being developed incrementally across multiple course milestones. MovieHub is designed to allow users to browse movies, search and filter results, view movie details, maintain a watchlist, and submit personal ratings or reviews.

## Live Demo

https://moviehub-csci3230u.netlify.app

The live site is the frontend only. Browsing, searching, movie details and the watchlist work. Accounts need the backend server, which runs locally (see Quick Start), so the login panel shows an "accounts unavailable" message online.

## Milestone 4 Short Video

https://drive.google.com/file/d/1dVfxZ0KoJhIGVDu-OlU4pAhlgHHjBHRh/view?usp=sharing

## Team

- David Zajac
- Mariyam Sohail
- Krisha Kandoi
- Tobenna Nnaobi
- Swhaib S

## Features

The application includes:

- Browse a collection of movies
- Search movies by title
- Filter movies by genre
- Sort movie results
- View detailed movie information
- Add and remove movies from a watchlist
- Submit personal ratings and reviews
- Responsive desktop and mobile layouts
- Accessible navigation, controls, and forms

## Data Source

MovieHub uses movie data from **The Movie Database (TMDB)**.

**Base API URL:**

`https://api.themoviedb.org/3`

Planned endpoints include:

- `/movie/popular`
- `/search/movie`
- `/movie/{movie_id}`
- `/genre/movie/list`
- `/discover/movie`

For **Milestone 2**, the React application used local/mock movie data. From **Milestone 3** the browse data comes from the live TMDB API (see [TMDB Setup](#tmdb-setup-live-movie-data)).

## Project Milestones

### Milestone 1 — Proposal and Static Prototype

Milestone 1 established the initial design and structure of MovieHub.

It includes:

- Project proposal
- Feature plan and vertical-slice ownership
- Wireframes
- Static HTML/CSS prototype
- Browse page
- Movie detail page
- Watchlist page
- Responsive styling
- Basic accessibility considerations

Relevant files and directories include:

```text
PROPOSAL.md
prototype/
wireframes/
```

The submitted Milestone 1 version is identified by the Git tag:

```text
m1
```

### Milestone 2 — React Foundation

Milestone 2 rebuilds the static prototype as a **Vite + React single-page application**.

The React version includes:

- Reusable React components
- Props
- `useState`
- React event handling
- Collection rendering with `.map()`
- Stable React keys
- Local/mock movie data
- Movie search
- Filtering and sorting
- Movie detail functionality
- Watchlist state and interactions
- Controlled rating/review form
- Responsive layouts
- Accessibility considerations

Each member is responsible for visible progress on their assigned vertical slice, with contributions reflected in the Git history.

### Milestone 3 — API/Data Source

Milestone 3 connects MovieHub to a real data source, adds accounts, and deploys the app.

It includes:

- Live movie data from TMDB (popular movies and search) with loading, error, and empty states
- Genre filter and sort options that work together with search
- React Router routes (`/`, `/movie/:id`, `/watchlist`)
- Watchlist saved per user in the browser
- A small Node.js + Express + SQLite backend for accounts (hashed passwords, session tokens)
- Login and create-account forms and a user menu
- A hero landing section, logo, and favicon
- A live frontend deployment (see [Live Demo](#live-demo))
- Automated frontend and backend tests

The graded Milestone 3 version is identified by the Git tag `m3`.

## Feature Ownership

Each team member is responsible for a primary vertical feature slice:

| Team Member | Feature Slice |
| --- | --- |
| David Zajac | Movie Search and Results |
| Mariyam Sohail | Movie Detail View |
| Krisha Kandoi | Watchlist / Saved Movies |
| Tobenna Nnaobi | Filtering and Sorting |
| Swhaib S | Personal Rating / Review Form |

Shared React foundation, styling, testing, review, and submission work is coordinated through the team's GitHub Project board.

## Quick Start

<!-- AI-assisted - see AI-USAGE.md #2 -->

Follow these steps in order to run MovieHub on your own computer. You need **two terminals** and your own free TMDB API key.

### 1. Requirements

- **Git** and **Node.js 22.13 or newer** (check with `node -v`; npm comes with Node).
- A free account at [themoviedb.org](https://www.themoviedb.org/) (step 3).

### 2. Clone the repository

```bash
git clone https://github.com/Computing-Crusaders/web-dev-project.git
cd web-dev-project
```

### 3. Get your own TMDB API key

1. Log in at [themoviedb.org](https://www.themoviedb.org/), open **Settings -> API**, and request a developer key. TMDB asks for a short form (app name, a URL, and what it is for); a personal or school project is fine, and a placeholder URL such as `http://localhost` works.
2. Copy the **API Key** (short hex string) or the **API Read Access Token** (long, starts with `eyJ`). Either works. Do not use your account password.

### 4. Install and configure

```bash
cd app
npm install
```

Then create your local key file in the same `app/` folder and paste your key into it:

```bash
copy .env.example .env.local      # Windows
cp .env.example .env.local        # macOS / Linux
```

Open `app/.env.local` and replace the placeholder so the line reads `VITE_TMDB_API_KEY=` followed by your key. `.env.local` is git-ignored, so your key is never committed. Never put your real key in `.env.example`.

Install the backend too (from the repository root):

```bash
cd ../server
npm install
```

### 5. Run it (two terminals, both from the repository root)

**Terminal 1 - backend (port 3001):**

```bash
cd server
npm start
```

It should print `MovieHub server listening on http://localhost:3001`. Leave it running.

**Terminal 2 - frontend (port 5173):**

```bash
cd app
npm run dev
```

Open <http://localhost:5173>. Popular movies should load with posters.

### 6. What needs what

| Feature | Needs |
| --- | --- |
| Browsing, search and movie details | Your TMDB key (frontend only) |
| Login and create account | The backend running in Terminal 1 (no key needed) |
| Ratings and reviews | Nothing extra (saved in your browser) |

### If something looks wrong

- **"TMDB API key is missing"**: check that the file is named exactly `app/.env.local`, that the line starts with `VITE_TMDB_API_KEY=`, and that you **restarted** `npm run dev` after saving (Vite only reads env files at startup).
- **"TMDB rejected the API key"**: the key was copied wrong. Copy it again from TMDB's API settings.
- **"Could not reach the server. Is it running?"** when logging in: start the backend (Terminal 1).
- **Engine or `node:sqlite` errors**: your Node is too old. Install Node 22.13 or newer.
- **Run the tests** with `npm test` inside `app/` or `server/`.

More detail: [TMDB Setup](#tmdb-setup-live-movie-data) and [Backend and Accounts](#backend-and-accounts-milestone-3).

## Backend and Accounts (Milestone 3)

<!-- AI-assisted - see AI-USAGE.md #1 -->

MovieHub has a small custom backend for accounts. It lives in `server/` and is built with **Node.js + Express** and **SQLite**. The React/Vite app in `app/` talks to it through `/api`. Movie data comes from TMDB, not from this backend (see TMDB Setup).

### Requirements

- **Node.js 22.13 or newer** (check with `node -v`). The backend uses Node's built-in `node:sqlite` module, so there is no database to install and no native build step.
- npm (installed with Node).

### Run it locally

These are the same steps as the [Quick Start](#quick-start); you need **two terminals**, both started from the repository root.

**Terminal 1 - backend (port 3001):**

```bash
cd server
npm install
npm start
```

The terminal should print `MovieHub server listening on http://localhost:3001`. Leave it running.

**Terminal 2 - frontend (port 5173):**

```bash
cd app
npm install
npm run dev
```

Open <http://localhost:5173>. During development Vite forwards every `/api` request to the backend on port 3001, so the backend must be running for login and account creation to work. This proxy only applies to `npm run dev`; it is not a deployment setup.

### Configuration

The backend works with no configuration. To change its defaults, copy `server/.env.example` to `server/.env` and edit the copy:

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3001` | Port the API listens on. If you change it, also update the `/api` proxy target in `app/vite.config.js`. |
| `DATABASE_PATH` | `./data/moviehub.db` | SQLite database file. Created automatically on first run. |

The backend needs no secrets (the TMDB key is a frontend setting, see TMDB Setup). `.env` files and database files (`*.db`) are git-ignored. To reset all accounts and reviews, stop the server and delete `server/data/moviehub.db`.

### API

| Method and path | Login required | Purpose |
| --- | --- | --- |
| `POST /api/auth/register` | No | Create an account. Returns the user and a session token. |
| `POST /api/auth/login` | No | Log in. Returns the user and a session token. |
| `GET /api/auth/me` | Yes | Return the logged-in user (used to restore the session after a refresh). |
| `POST /api/auth/logout` | Yes | End the current session. |
| `GET /api/movies/:movieId/reviews` | No | List all reviews for a TMDB movie ID. |
| `PUT /api/movies/:movieId/reviews/me` | Yes | Create or update your own review. |
| `DELETE /api/movies/:movieId/reviews/me` | Yes | Delete your own review. |

Protected requests send `Authorization: Bearer <session token>`.

Rules enforced by the server:

- Usernames are 3-30 characters and unique (case-insensitive). Passwords are 8-128 characters.
- A review has an integer rating from 1 to 5 and optional text of up to 500 characters. Each user has at most one review per movie, and can only change or delete their own.

The review endpoints and `app/src/services/reviewService.js` are available for a future shared-reviews feature. The app's review form currently saves to the browser (`localStorage`).

### How accounts are kept safe

- Passwords are hashed on the server with Node's built-in `scrypt` and a random salt per password. Plaintext passwords are never stored, logged, or returned.
- The browser stores only a random session token (in `localStorage`), never a password. The server stores only a SHA-256 hash of that token, and sessions expire after 7 days.
- Old Milestone 2 mock accounts (`movieHubUsers` in `localStorage`) are deleted when the app loads. They are not migrated.
- Per-user preferences stay in the browser's `localStorage`, under `moviehub-preferences:<user id>`.
- This is a course prototype. It has no rate limiting, password reset, or HTTPS setup, and a token kept in `localStorage` is readable by any script on the page (an `httpOnly` cookie would be the safer choice in production).

### Tests

```bash
cd server
npm test
```

Backend tests use an in-memory SQLite database and cover registration, login, session restore and logout, session expiry, password safety, and review permissions.

```bash
cd app
npm test
```

Frontend tests cover the API client, the auth service, the login and create-account forms, `AuthPanel`, and the preferences hook.

## TMDB Setup (live movie data)

<!-- AI-assisted - see AI-USAGE.md #2 -->

The browse page loads live data from TMDB. Every teammate needs their own free TMDB credential; the key is never committed to git.

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/) and open **Settings -> API** to request a developer key (a short form; a personal or school project is fine).
2. Copy either the **API Key** (short hex string) or the **API Read Access Token** (long, starts with `eyJ`). Both work.
3. In `app/`, copy the template: `copy .env.example .env.local` (Windows) or `cp .env.example .env.local` (macOS/Linux).
4. Open `app/.env.local` and replace the placeholder: `VITE_TMDB_API_KEY=your_real_key_here`
5. Restart `npm run dev`. Vite only reads env files at startup.

`app/.env.local` is git-ignored; `app/.env.example` (placeholder only) is the committed template. If the key is missing or still the placeholder, the app shows a message explaining how to set it up. Because the variable starts with `VITE_`, it is bundled into the browser code, so use a TMDB read key only and never reuse a credential that matters elsewhere.

**TMDB logo (attribution):** the footer shows the required TMDB notice and, if present, an approved TMDB logo. Download one from TMDB's [logos and attribution page](https://www.themoviedb.org/about/logos-attribution) and save it as `app/public/images/tmdb-logo.svg` (it is hidden automatically if the file is missing).

TMDB code lives in `app/src/api/tmdbClient.js` (requests and auth), `app/src/services/tmdbMapper.js` (TMDB -> MovieHub shape), `app/src/services/genreService.js` (genre id -> name) and `app/src/services/movieService.js` (popular, search, details).

## Development Workflow

The team uses **GitHub Issues** and a **GitHub Project board** to organize and track development.

The project board uses the following workflow:

- Backlog
- In Progress
- Review
- Done

Development work should generally follow this process:

1. Select an assigned issue or sub-issue.
2. Move the issue to **In Progress**.
3. Complete the work on an appropriate feature branch.
4. Commit and push the changes.
5. Open a pull request.
6. Review the changes before merging into `main`.
7. Move completed work to **Done**.

This workflow helps keep individual contributions visible in the Git history and makes project progress easier to track.

## Milestone Tags

Graded milestone versions are identified using Git tags.

Current/planned milestone tags include:

| Milestone | Tag |
| --- | --- |
| Milestone 1 — Proposal and Static Prototype | `m1` |
| Milestone 2 — React Foundation | `m2` |
| Milestone 3 — API/Data Source | `m3` |

The `m1` tag identifies the submitted Milestone 1 version.

The `m2` tag identifies the submitted Milestone 2 version.

The `m3` tag identifies the final graded Milestone 3 version.

## Future Work

- **Shared reviews across users.** The backend already has review endpoints, but showing other users' reviews on the live site needs the backend hosted separately. The deployed site is frontend-only, so ratings and reviews are saved in each person's own browser for now.
- Hosting the backend so accounts work on the live site.

## AI Usage

Any AI-assisted work used in submitted project material is documented according to the course requirements in:

`AI-USAGE.md`

AI-assisted changes should be documented according to the project's course requirements before submission.
