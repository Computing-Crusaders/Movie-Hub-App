# AI-USAGE.md

This file logs every time an AI tool contributed to submitted code in this project.
See the course AI policy (`ai-policy.md`). Each AI-assisted file carries a marker
comment: `// AI-assisted - see AI-USAGE.md #<n>`.

---

## Log

### #1 - Milestone 3 backend, auth, and shared-reviews API, plus frontend auth integration
- **Date:** 2026-11-13
- **Member:** David Zajac
- **Tool / model:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Note on earlier work:** An earlier attempt at this same feature using a paid model was
  discarded. None of its code is part of this submitted implementation. This implementation
  was generated from scratch, starting from a clean snapshot of the project.
- **Files:**
  - Backend (`server/`): `package.json`, `.env.example`, `src/index.js`, `src/app.js`,
    `src/db.js`, `src/password.js`, `src/sessions.js`, `src/middleware/requireAuth.js`,
    `src/routes/auth.js`, `src/routes/reviews.js`, `tests/helpers.js`, `tests/auth.test.js`,
    `tests/reviews.test.js`
  - Frontend, new (`app/src/`): `api/client.js`, `api/client.test.js`,
    `services/authService.js`, `services/authService.test.js`, `services/reviewService.js`,
    `context/authContext.js`, `context/AuthProvider.jsx`, `hooks/useAuth.js`,
    `hooks/usePreferences.js`, `hooks/usePreferences.test.js`, `components/LoginForm.jsx`,
    `components/LoginForm.test.jsx`, `components/CreateAccountForm.jsx`,
    `components/CreateAccountForm.test.jsx`, `components/AuthPanel.test.jsx`,
    `test/setup.js`
  - Frontend, edited: `app/src/components/AuthPanel.jsx` (rewritten and split into forms),
    `app/src/main.jsx` (wrapped in `AuthProvider`), `app/vite.config.js` (`/api` proxy and
    test settings), `app/package.json` and `app/package-lock.json` (test scripts and
    dev dependencies)
  - Project root: `.gitignore`, `README.md` (new "Backend and Accounts" section only),
    `AI-USAGE.md`
  - JSON files (`package.json`, `package-lock.json`) cannot hold comments, so they have no
    marker line; they are listed here instead.
- **Prompt (verbatim):** three prompts defined the work. Later messages were short
  follow-ups (approvals such as "go", pasted terminal output from running the tests,
  screenshots of the running app, and questions about unpacking the zip files).

  Prompt 1 (initial request, sent as a text attachment):

  ```text
  I need help implementing part of my CSCI 3230U Web Application Development M3 project.

  Important academic-integrity constraint:
  This implementation must be created independently using this free model from the clean project state I provide. Do not assume, reproduce, or recreate code from any prior AI implementation. Build the feature independently from the requirements below.

  You cannot access my local computer directly. Please give me complete file contents with exact file paths, and I will create or replace the files myself.

  Do not tell me to commit, push, create branches, open PRs, modify GitHub issues/project boards, tag releases, or make remote changes.

  Project:
  MovieHub is a React/Vite movie discovery application.

  Existing team ownership:
  - David: backend/auth foundation and search/TMDB integration
  - Krisha: persisted watchlist and watchlist page
  - Swhaib: review UI
  - Mariyam: movie detail and routing
  - Tobenna: filtering/sorting and deployment work

  Do not take over another team member's UI slice.

  I need a small custom backend and auth foundation.

  Frontend requirements:
  - React/Vite remains the main application
  - TMDB remains the movie-data source
  - do not implement live TMDB integration yet
  - do not change the watchlist implementation
  - do not implement the review UI
  - do not implement routing/movie detail
  - do not implement filtering/sorting

  Backend requirements:
  - Node.js + Express
  - SQLite
  - keep it small and understandable
  - backend runs on port 3001
  - React/Vite runs on port 5173
  - Vite proxies `/api` requests to the server during development

  Accounts/auth:
  - create account with username and password
  - username unique
  - passwords must never be stored in plaintext
  - hash passwords server-side using a secure Node approach
  - login
  - logout
  - restore logged-in user after browser refresh
  - browser may store a random session token, but never a password
  - sessions expire
  - remove or ignore any old M2 plaintext-password localStorage account data

  Minimum auth API:
  - POST `/api/auth/register`
  - POST `/api/auth/login`
  - GET `/api/auth/me`
  - POST `/api/auth/logout`

  Shared reviews backend only:
  - GET `/api/movies/:movieId/reviews`
  - PUT `/api/movies/:movieId/reviews/me`
  - DELETE `/api/movies/:movieId/reviews/me`

  Review requirements:
  - keyed by TMDB movie ID
  - users may create/update/delete only their own review
  - everyone can read public reviews
  - include rating and review text
  - do not implement the review UI; Swhaib owns that

  Frontend integration:
  - small API client
  - auth service functions
  - review service functions
  - React Context for logged-in user
  - `useAuth` hook
  - split login and create-account forms out of the oversized `AuthPanel`
  - keep `AuthPanel` simple
  - preserve existing M2 behavior where possible
  - preferences remain per-user in localStorage using a small hook
  - never store passwords in localStorage

  Testing:
  - frontend tests for auth forms/API client where appropriate
  - backend tests for registration, login, session restore/logout, password safety, and review permissions
  - use an in-memory SQLite database for backend tests if practical

  Configuration:
  - no secrets committed
  - appropriate `.gitignore`
  - `.env.example` only where necessary
  - README local setup documentation
  - no Supabase
  - no Firebase
  - no follow/user-search feature

  Work in four stages and stop after each stage so I can add the files and test them:

  Stage 1:
  - server/database/auth/review API
  - backend tests

  Stage 2:
  - frontend API client
  - auth service
  - review service
  - AuthProvider/useAuth

  Stage 3:
  - split AuthPanel
  - LoginForm/CreateAccountForm
  - usePreferences
  - frontend tests

  Stage 4:
  - README
  - .env.example
  - final cleanup

  Before Stage 1:
  1. inspect the clean files/project structure I provide
  2. list exactly which files you plan to add or modify
  3. explain how you will avoid touching Krisha, Swhaib, Mariyam, and Tobenna's slices
  4. wait for me to say "go"

  After each stage, tell me exactly which commands I should run locally to test it.

  At the end:
  - list every changed/new file
  - explain what each does
  - confirm no plaintext passwords or secrets exist
  - confirm teammate-owned UI slices were not changed
  - do not provide any git commit/push commands unless I explicitly ask later.
  ```

  Prompt 2 (decisions before Stage 1):

  ```text
  Before you start Stage 1, use these decisions:

  1. Use Node's built-in `node:sqlite` and document that Node 22.13+ is required.
  2. Use a random Bearer session token rather than an httpOnly cookie for this course prototype.

  * Return the token after register/login.
  * Store only the token in the browser.
  * Never store the password.
  * Store only a hash of the token on the server.
  * Send it as `Authorization: Bearer <token>`.
  * Sessions should expire.
  * Keep this implementation small and understandable.

  3. Use:

  * usernames: 3–30 characters
  * passwords: 8–128 characters
  * reviews: integer rating 1–5 and text up to 500 characters

  4. Delete the old `movieHubUsers` localStorage entry rather than migrating it.
  5. For AI documentation, use `AI-USAGE.md` entry #1 for this submitted free-model implementation and mark AI-assisted files accordingly. Include a short truthful note that an earlier paid-model attempt was discarded and is not part of the submitted implementation.

  Before generating code, confirm the exact model name you are currently using and whether it is the model available to me on Claude's free plan.
  Then wait for me to say `go`.
  ```

  Prompt 3 (confirmation and start of Stage 1):

  ```text
  My Node version is: v24.13.0
  I confirmed from Anthropic's current pricing/model information that Sonnet is available on the Claude Free plan, and I am using this through the regular Claude.ai free chat rather than Claude Code or API billing.
  Use `AI-USAGE.md` entry #1 for this implementation.
  Go ahead with Stage 1 only.
  Please:

  * implement only the backend/server files and backend tests from the plan
  * keep the implementation independent from any earlier paid-model attempt
  * add the `AI-assisted - see AI-USAGE.md #1` markers
  * do not touch any frontend/team-owned files yet
  * after Stage 1, stop and show me every file created, the complete commands I should run locally, and the expected test result before we proceed to Stage 2.
  ```

- **What it produced & what I changed:** The assistant produced all the files above in four
  stages (backend, frontend API layer, auth forms and tests, documentation). I added them to
  the project and tested each stage locally: backend tests, frontend tests, lint, build, and
  manual checks in the browser. I did not rewrite the generated code by hand. After testing
  I made two follow-up changes: I reported that stopping the backend showed "Request failed
  (502)" instead of a clear message, and the assistant fixed it; and I installed jsdom 29
  (`npm install -D jsdom@29`) after an engine warning on Node 24.13. Teammate-owned files
  (watchlist, review form, movie detail and routing, filtering and sorting, search, and the
  mock movie data) were not modified.

- **Follow-up (2026-11-14):** moved the logged-in username and Log out button to the navbar
  (`app/src/components/UserMenu.jsx`, `.css`, `.test.jsx`; small `Navbar.jsx` change) and made the
  "Logged in successfully." note disappear after a few seconds (`AuthProvider.jsx`,
  `authContext.js`, `useAuth.js`, `AuthPanel.jsx`, `AuthPanel.css`, `AuthPanel.test.jsx`,
  `App.test.jsx`). Prompt: "instead of having that 'logged in as x' it has a temporary note that
  says something like 'logged in successfully' that disappears after some time and the name of the
  user can be in the top right that shows who's logged in".
- **Follow-up (2026-11-17):** changed the Watchlist link in `app/src/components/Navbar.jsx` from a plain anchor to a React Router `<Link>` so it doesn't reload the page or 404 on a static host. Prompt: "can i just merge it and you can help me adjust it?" (about Krisha's PR #122).

- **Follow-up (2026-11-20):** accounts now fail gracefully when there is no backend (for example on a static deployed site). `apiRequest` marks unreachable, gateway and HTML answers as `unavailable`; `AuthProvider` checks the server on page load and exposes `serverAvailable` and `retryServerCheck`; `AuthPanel` shows "Accounts are unavailable right now..." with a Try again button instead of login forms that cannot work. Files: `app/src/api/client.js`, `app/src/api/client.test.js`, `app/src/services/authService.js`, `app/src/services/authService.test.js`, `app/src/context/AuthProvider.jsx`, `app/src/context/authContext.js`, `app/src/hooks/useAuth.js`, `app/src/components/AuthPanel.jsx`, `app/src/components/AuthPanel.css`, `app/src/components/AuthPanel.test.jsx`. Prompt: "what should i do immediately right now? The cleanup PR and the message in the login panel when the server cant be reached."

### #2 - Milestone 3 TMDB API integration (client, mapper, genre helper, tests)
- **Date:** 2026-11-14
- **Member:** David Zajac
- **Tool / model:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Stage B (UI wiring) files:** `app/src/App.jsx` (edited: live data, loading/error/empty
  states, attribution), `app/src/hooks/useMovies.js`, `app/src/hooks/useMovies.test.jsx`,
  `app/src/hooks/useMovieDetails.js`, `app/src/hooks/useMovieDetails.test.jsx`,
  `app/src/components/TmdbAttribution.jsx`, `.css`, `.test.jsx`, `app/src/App.test.jsx`,
  `app/src/services/tmdbMapper.js` and its test (poster placeholder)
- **Files (Stage A, data layer):** `app/.env.example`, `app/src/api/tmdbClient.js`,
  `app/src/api/tmdbClient.test.js`, `app/src/services/tmdbMapper.js`,
  `app/src/services/tmdbMapper.test.js`, `app/src/services/genreService.js`,
  `app/src/services/movieService.js`, `app/src/services/movieService.test.js`,
  `README.md` (new "TMDB Setup" section and two updated lines)
- **Prompt (verbatim):** "yes, lets do that, make sure when doing it to make a file that my API key would go in to read the data and which file it should go in" (following the board task "[M3] TMDB API integration - David").
- **Follow-up prompts (summarized; exact wording not kept):** I told the assistant the movies loaded correctly (starting "seems to load movies correctly") and attached my current `App.jsx`, asking it to fix the double page heading; I asked whether the README instructions were sufficient for a teammate to set up the project (starting "do you believe the instructions are sufficient in the README"); and I said yes to adding the suggested instructions to the README Quick Start section (starting "yes, can you add that for me").

### #3 - Milestone 3 movie detail route, compact movie cards, and tests
- **Date:** 2026-11-16
- **Member:** Mariyam Sohail
- **Tool / model:** Claude (`claude-opus-5-5`), used through the Claude app
- **Note on earlier work:** `MovieDetail.jsx`, `MovieCard.jsx`, `MovieGrid.jsx`, and the
  Milestone 2 `App.jsx` wiring were first generated with Claude during Milestone 2, with
  verbal approval from the TA. They were not logged at the time, so they are recorded here.
- **Files:**
  - New (`app/src/`): `hooks/useMovieById.js`, `components/MovieDetailPage.jsx`,
    `components/MovieDetailPage.test.jsx`, `components/MovieCard.test.jsx`
  - Edited (`app/src/`): `components/MovieDetail.jsx` (Back is a route link, no "null min"
    when runtime is missing), `components/MovieCard.jsx` (title links to `/movie/:id`,
    square +/✓ watchlist icon button), `components/MovieGrid.jsx` (removed `onSelect`),
    `main.jsx` (wrapped in `BrowserRouter`), `App.jsx` (routes for `/`, `/movie/:id`, and a
    not-found page; search and watchlist logic unchanged), `App.test.jsx` (David's tests
    updated for routing, plus deep-link and not-found tests), `App.css` (compact card grid,
    icon button, tighter detail page)
  - `app/package.json` and `app/package-lock.json` (added `react-router-dom`). JSON files
    cannot hold comments, so they have no marker line.
- **Prompt (verbatim):** the main prompts that defined the work. Other messages were pasted
  terminal output, screenshots, and short step-by-step questions.
  - "ok im here now whats my part lets do it"
  - "wait before that the ta mentionedwe should icons squares and reduce whitespace as a
    suggestion do u thinksit too mch wokr or can we just do it"
  - "yes an maybe he wanted it to appear aquare movie iconms im not sure"
- **What it produced & what I changed:** The assistant read the existing `App.jsx`,
  `movieService.js`, `tmdbMapper.js`, `useMovieDetails.js`, and `main.jsx` and built the
  detail route on top of David's `getMovieDetails` (which already checks `res.ok` and maps
  TMDB's shape). I added the files, installed `react-router-dom`, and tested locally:
  clicking a movie opens `/movie/<id>`, refreshing that URL still loads the movie, an
  invalid id shows an error with Try again, and Back returns to the grid with the search
  kept. `npm test` passes (112 tests) and `npm run lint` is clean. 
  . David's `useMovieDetails.js` is no longer used by `App.jsx` but
  was left in place for him to decide on.
  ### #4 - M3 Watchlist and Persisted User State

- **Date:** 2026-11-17
- **Member:** Krisha Kandoi
- **Tool:** ChatGPT
- **Files:** `App.jsx`, `App.test.jsx`, `Navbar.jsx`, `useWatchlist.js`, `useWatchlist.test.jsx`

**My Work:**
- Integrated Watchlist persistence using localStorage.
- Added the `/watchlist` route and updated navigation.
- Connected saved movies to individual user accounts.
- Tested adding, removing, refreshing, and logging back in.
- Verified that all 115 automated tests passed.

**AI Assistance:**
- Helped explain React hooks and localStorage.
- Provided code examples for persistence and automated tests.
- Assisted with debugging and fixing test errors.

**Result:** Watchlist functionality works with persistent, user-specific saved movies in the browser.

### #5 - M3 Hero Section, Logo and Favicon

- **Date:** 2026-11-21
- **Member:** David Zajac
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `Hero.jsx`, `Hero.css`, `Hero.test.jsx`, `Logo.jsx`, `Logo.css`, `public/favicon.svg`, `index.html`, `Navbar.jsx`, `App.jsx`, `SearchBar.jsx`, `SearchBar.css`, `index.css`

**My Work:**
- Asked for a landing hero (as the TA requested), a site logo and a favicon, and picked the logo style.
- Reviewed the result in the browser and ran lint, tests and build.

**Prompts (verbatim unless marked as summarized):**
- (Summarized; exact wording not kept) I said there were a number of things missing from the project board (starting "i feel like there are a number of things missing from this board"), pasted my group notes, the TA feedback and group messages, and said the TA also wanted a hero page like the attached `hero.png`. I then asked whether to message the group first or create the issue on the board.
- "what can i do right now before their response"
- "i like the primary long blue" (logo choice)
- "okay, i think we can do these two small things in the same commit" (search bar styling and the side border)
- "one thing he mentioned was using the whitespace wisely so maybe remove the side lines a little?"

**AI Assistance:**
- Wrote an original hero component with the page's single visible `<h1>`, a button that focuses the search box and a link to the watchlist.
- Wrote an original SVG film-frame logo used in the navbar and as the favicon, replaced the default page title, and added two tests.
- Used `home-hero` class names so the older template `.hero` styles used by the watchlist page are not affected.
- Styled the search bar and removed the starter template's side border.
- Widened the page layout (`#root` width in `index.css`) to use the side whitespace better. The `index.css` change is both the removed side border and the wider column.

**Result:** Home page has a hero banner, logo and favicon. `npm test` passes (122 tests) and `npm run lint` and `npm run build` succeed.

### #6 - M3 Deployment (Netlify redirects and manual deploy) and README final pass

- **Date:** 2026-11-22
- **Member:** David Zajac
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `app/public/_redirects` (a one-line file, so no marker), `README.md`

**My Work:**
- Asked how to deploy the frontend, then created the Netlify site and uploaded the built `app/dist` folder myself.
- Checked the live site and made it public.
- Reviewed and applied the README changes.

**Prompts (verbatim):**
- "now how do i set up a netlify site?"
- "do i create in app or in root?"
- "here is the README, what lines still need fixing and is reviews and social features really not possible, i feel like that was a thing he mentioned and we mentioned and he said that that would be a good feature add or could that be a milestone 4 add?"

**AI Assistance:**
- Explained how to host the frontend on Netlify.
- Wrote the `/* /index.html 200` rule so `/movie/:id` and `/watchlist` survive a refresh.
- Explained that Netlify's free plan will not build a private organization repo, so the site is deployed by uploading `app/dist`.
- Listed README lines that were out of date (Live Demo placement, Milestone 3 section, Milestone Tags table, review wording, Future Work).

**Result:** The frontend is live at https://moviehub-csci3230u.netlify.app, and the README documents it.

### #7 - M3 Genre Filter and Sort (TMDB discover, search filtering, dropdowns)

- **Date:** 2026-11-23
- **Member:** David Zajac
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `app/src/components/FilterBar.jsx`, `app/src/components/FilterBar.css`, `app/src/hooks/useGenres.js`, `app/src/services/sortOptions.js`, `app/src/services/movieService.js`, `app/src/services/genreService.js`, `app/src/hooks/useMovies.js`, `app/src/App.jsx`, and their tests

**My Work:**
- Found that the genre filter and sort (issue #31) had no branch or commits and the TA had named them as missing, so I built a version as a backup and told the group before opening the PR.
- Chose the design: a genre dropdown and a sort dropdown under the search box, working together with search.
- Zipped the project and sent it to Claude, then ran the tests, lint and build and tested the dropdowns in the browser against live TMDB data.

**Prompts (verbatim unless marked as summarized):**
- (Summarized; exact wording not kept) I asked what I could start with this morning, since nobody in the group had responded.
- (Summarized; exact wording not kept) I agreed to build the genre filter and sort myself and sent a zip of `main-check`.

**AI Assistance:**
- Wrote a `FilterBar` component with accessible labeled dropdowns, and a `useGenres` hook that loads TMDB's genre list and falls back to "All genres" if it fails.
- Added `discoverMovies` (TMDB `/discover/movie` with `with_genres` and `sort_by`), with a minimum vote count for rating sorts and a release-date cap for newest.
- Search results are filtered by genre and sorted in the browser, because TMDB's search endpoint cannot do either.
- Updated `useMovies` so genre and sort are part of the request key (stale requests are still aborted) and added tests for the service, hook and App.

**Result:** The home page can browse by genre and sort, and both work together with search. `npm test` passes (135 tests) and `npm run lint` and `npm run build` succeed.

### #8 - M3 Blurred quick-view popup (UI polish #118)

- **Date:** 2026-11-24
- **Member:** David Zajac
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `app/src/components/QuickView.jsx`, `app/src/components/QuickView.css`, `app/src/components/MovieCard.jsx`, `app/src/components/MovieGrid.jsx`, `app/src/App.css` (appended block), and test `QuickView.test.jsx`

**My Work:**
- Went through the TA feedback and the board and listed what was still missing on the browse page, then chose the behavior: open a blurred quick-view with a "View more info" button when a poster is clicked.
- Told the group and Mariam, who owns the card files I touched, before opening the PR.
- Ran the tests, lint and build, and checked the popup in the browser.

**Prompts (verbatim unless marked as summarized):**
- (Summarized; exact wording not kept) I described the blurred popup the TA asked for, with a "view more info" button, and asked Claude to build it and send the changed files.

**AI Assistance:**
- Added a `QuickView` dialog (blurred, dimmed background; title, year, rating, genres, short overview; "View more info", "Add to watchlist" and "Close"). It closes with Escape, the Close button or a click outside, keeps keyboard focus inside while open, and returns focus to the poster afterwards.
- `MovieCard` poster is now a button that opens the quick-view, and `MovieGrid` holds which movie is open.
- Wrote tests for the quick-view (content, closing, focus, watchlist button).

**Result:** Clicking a poster opens the quick-view. `npm test`, `npm run lint` and `npm run build` succeed.

### #9 - M3 Separate login page and navbar Log in / Sign up buttons (UI polish, #118)

- **Date:** 2026-11-24
- **Member:** David Zajac
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `app/src/components/LoginPage.jsx`, `app/src/components/LoginPage.css`, `app/src/components/AuthNotice.jsx`, `app/src/components/Navbar.jsx`, `app/src/components/Navbar.css`, `app/src/components/AuthPanel.jsx` (two small props), `app/src/App.jsx` (one route), `app/src/App.test.jsx` (one mock line), and tests `LoginPage.test.jsx`, `Navbar.test.jsx`

**My Work:**
- Chose the design from the TA's M2 feedback ("each page separate: login/create, search, watchlist"): keep the home page as the first page, add Log in and Sign up buttons to the navbar that open a separate login page.
- Decided against a login-first page, because the live Netlify site has no backend and accounts are unavailable there.
- Tested a real sign-up, login, refresh, logout and a wrong password against the local server.

**Prompts (verbatim unless marked as summarized):**
- (Summarized; exact wording not kept) I asked for the login/signup form to be a separate page, possibly shown first, then decided the home page should stay first and the navbar should have Log in / Sign up buttons that open the separate page.

**AI Assistance:**
- Added a `/login` route and `LoginPage`. `/login?mode=create` opens the create-account tab, and the page has a "Continue browsing without an account" link.
- Added Log in and Sign up buttons to the navbar (hidden while logged in or while the session is being checked).
- Moved the login panel out of the header on every page. Added `AuthNotice` so the short "Logged in" / "Logged out" notes still show on every page.
- `AuthPanel` got optional `initialMode`, `onFinished` and `showNotice` props. Existing behavior is unchanged.
- Wrote tests for the login page and navbar buttons.

**Result:** The login and create-account forms are on their own page, the "Accounts are unavailable" message no longer shows at the top of every page, and the home page is unchanged. `npm test` passes, and `npm run lint` and `npm run build` succeed.

### #10 - M3 Fixes and tests for Swhaib's review feature (#135, issue #115)

- **Date:** 2026-11-24
- **Member:** David Zajac (fixes on top of Swhaib's commit in PR #135; his code and authorship are unchanged except where listed below)
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `app/src/utils/reviewValidation.js` (added `RATING_MIN`), `app/src/hooks/useReviews.js` (safe loading, no setState in an effect), `app/src/components/ReviewForm.jsx` (removed an unused import), `app/src/components/ReviewForm.css` (new), `app/src/components/SavedReview.jsx` and `.css` (small accessibility and color changes), `app/src/components/MovieDetail.jsx` (passes the saved review through), `app/src/components/MovieDetailPage.test.jsx` (mocks `useAuth`), and new tests `reviewValidation.test.js`, `useReviews.test.jsx`, `SavedReview.test.jsx`, `ReviewForm.test.jsx`

**My Work:**
- Ran Swhaib's branch locally: `npm run build` failed (missing `ReviewForm.css`), `npm run lint` had 4 errors, and 7 `MovieDetailPage` tests plus `App.test.jsx` failed.
- Checked in the browser that saving, updating, refreshing and separating guest and logged-in reviews work after the fixes.

**Prompts (verbatim unless marked as summarized):**
- (Summarized; exact wording not kept) I pasted Swhaib's PR diff and my `npm run lint`, `npm test` and `npm run build` output and asked what was wrong and how to fix it without changing his design.

**AI Assistance:**
- Identified each failure from the output and wrote the fixes: defined `RATING_MIN`, removed the unused `RATING_MAX` import, added the missing stylesheet, made `useReviews` reload when the user changes during render instead of in an effect and ignore corrupted storage, connected `MovieDetail` to `SavedReview` and `ReviewForm`, and mocked `useAuth` in the page tests.
- Wrote the four new test files.

**Result:** `npm run lint` and `npm run build` succeed and `npm test` passes, including the new tests.

### #11 - M3 "Skip for now" button on the preferences onboarding

- **Date:** 2026-11-24
- **Member:** David Zajac
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `app/src/components/PreferencesForm.jsx`, `app/src/components/PreferencesForm.css`, `app/src/components/AuthPanel.jsx`, and test `app/src/components/AuthPanel.test.jsx`

**My Work:**
- Noticed that the preferences form shown after creating an account forces a genre choice, which a new user may not want to do, and asked for a small "Skip for now" button.
- Ran the tests, lint and build, and checked in the browser that skipping works and saves nothing.

**Prompts (verbatim unless marked as summarized):**
- (Summarized; exact wording not kept) I asked for just a small skip button on the preferences form for people who do not want to fill it out.

**AI Assistance:**
- Added an optional `onSkip` prop and a "Skip for now" button to `PreferencesForm`, and a small `handleSkipPreferences` in `AuthPanel` that closes the form, shows a short "Welcome to MovieHub!" note and saves no preferences.
- Wrote a test that creates an account, skips, and checks that nothing is saved and no genre is demanded.

**Result:** `npm test` (172 tests), `npm run lint` and `npm run build` succeed.

### #12 - Review Feature

- **Date:** 2026-11-25
- **Member:** Swhaib Sudaad
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat
- **Files:** reviewValidation.js, useReviews.js, ReviewForm.jsx, SavedReview.jsx, SavedReview.css

**My Work:**
- Integrated rating and review persistence using localStorage with a new useReviews hook.
- Added validation in reviewValidation.js and rebuilt ReviewForm.jsx with accessible error messages.
- Connected saved ratings and reviews to individual user accounts, with a guest fallback for logged-out visitors.
- Displayed the saved review on the movie-detail page with SavedReview.jsx, and let users update it.

**AI Assistance:**
- Helping with debugging when needed
- Fixing the code format (indentation, spacing, etc.)
- Giving situations where the user could break the review system (codes for this was not added)
  
**Result:** A working review system
### #13 - M3 Watchlist Page Improvements

- **Date:** 2026-11-25
- **Member:** Krisha Kandoi
- **Tool / Model:** ChatGPT (GPT-6, Plus plan)
- **File:** `app/src/components/Watchlist.jsx`
- **Issue:** #114 - Watchlist

**My Work:**
- Integrated the updated Watchlist into the existing MovieHub project.
- Maintained the existing card layout and styling.
- Added poster display and links to movie detail pages using React Router.
- Verified that adding, removing, and saving movies after refreshing still work.
- Tested the feature manually and ran 172 automated tests, lint, and build successfully.

**Prompt (verbatim):**
"please help me faster because I have to presetn after 1 hr so please"

I also shared my existing Watchlist code and screenshots for step-by-step guidance.

**AI Assistance:**
- Helped me understand how to display posters and use React Router links.
- Provided the JSX implementation that I integrated into the project.
- Guided me through testing, debugging, and checking errors.

**Result:** A working Watchlist with movie poster cards, clickable movie details, and persistent saved movies.

### #14 - M3 Fix for the watchlist hook test and new Watchlist page tests (issue 114)

- **Date:** 2026-11-25
- **Member:** David Zajac (on top of Krisha's commits in PR 141; her code and authorship are unchanged)
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `app/src/hooks/useWatchlist.test.jsx` (one line fixed) and new test `app/src/components/Watchlist.test.jsx`

**My Work:**
- Ran Krisha's branch before merging: 3 `useWatchlist` tests failed and lint reported 5 errors, because an AI-assisted comment had been joined onto the same line as the `import`, which commented the import out.
- Asked Claude for the fix and for tests for her new watchlist page, then ran the tests, lint and build and checked the page in the browser.

**Prompts (verbatim unless marked as summarized):**
- (Summarized; exact wording not kept) I pasted the failing test and lint output from Krisha's branch and asked for a fix and for tests for her Watchlist page.

**AI Assistance:**
- Identified the cause (comment and import on one line) and put the comment on its own line above the import.
- Wrote 7 tests for the Watchlist page: poster, year and rating; links to the detail page; the Remove button; one Remove button per movie; a movie with no poster, year or rating; entries without an id; and the empty state.

**Result:** `npm test`, `npm run lint` and `npm run build` succeed.

### #15 - M4 Recharts "My stats" page: setup, helpers, genre chart (issue: M4 Recharts)

- **Date:** 2026-12-02
- **Member:** David Zajac
- **Tool:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), used through the regular claude.ai free chat (free model only)
- **Files:** `app/package.json` and `app/package-lock.json` (added `recharts`); `app/src/utils/stats.js` and `stats.test.js`; `app/src/components/StatsPage.jsx`, `StatsPage.css`, `StatsPage.test.jsx`, `GenreChart.jsx`, `GenreChart.test.jsx`; placeholder components `DecadeChart.jsx`, `RatingsChart.jsx`, `SummaryTiles.jsx`; `/stats` route (lazy loaded) in `App.jsx` and `App.test.jsx`; "Stats" link in `Navbar.jsx`, `Navbar.test.jsx` and `Navbar.css`; research note `docs/m4/david.md`

**My Work:**
- Chose the M4 concept with the group. I asked Claude to compare candidate concepts against the lecture slides so we did not pick something already taught (this ruled out Zustand), and checked with the TA that overlap with another group is fine as long as we do not copy.
- Planned the split of the page into one file per teammate so the group's PRs do not conflict.
- Ran the tests, lint and build, and opened the page in the browser at desktop and phone width.

**Prompts (verbatim unless marked as summarized):**
- (Summarized; exact wording not kept) I shared the M4 requirements and the lecture slides and asked which concept would be best and not already taught.
- (Summarized; exact wording not kept) I asked for the setup PR for the Recharts plan: install, `/stats` route, helper functions, and a genre chart.

**AI Assistance:**
- Compared candidate concepts (Recharts, i18n, Framer Motion) against the slides.
- Wrote the first version of the stats helper functions and their tests, the page and genre chart, the placeholder components, the lazy-loaded route, the nav link and the tests.
- Found that mocking `ResizeObserver` makes Recharts charts disappear in jsdom and that `initialDimension` alone is enough.
- Fixed low-contrast headings and a navbar that overflowed on phones after the third link was added.
- Pulled sources and drafted the research note, which I read and edited.

**Result:** `npm test`, `npm run lint` and `npm run build` succeed. `/stats` shows a genre bar chart of the saved movies, with the other charts as placeholders for the rest of the group.

### #16 - M4 Watchlist by Release Decade (Issue#144)

- **Date:** 2026-12-09 to 2026-12-13
- **Member:** Krisha Kandoi
- **Tool / Model:** ChatGPT (GPT-6.2, Plus plan)
- **Files:**
  - `app/src/components/DecadeChart.jsx`
  - `app/src/components/DecadeChart.test.jsx`
  - `docs/m4/krisha.md`

**My Work:**
- Reviewed the assigned task and existing project structure.
- Created a separate branch for my M4 contribution.
- Reviewed the existing GenreChart component and decadeCounts function.
- Integrated the DecadeChart into the MovieHub application.
- Resolved local dependency and application setup issues.
- Checked the bar chart and average rating line using saved movies.
- Ran both required automated tests and verified the results.
- Reviewed and prepared my individual research documentation.

**Prompts (summarized):**
- Help me understand my assigned tasks and provide step-by-step guidance.
- Why is the application showing the previous project instead of the new one?
- Help me understand the DecadeChart implementation.
- How can I resolve the Recharts installation error?
- What should I include in my individual research file?
- Explain Recharts and its components in simple words.
- Help me prepare the AI usage documentation.

**AI Assistance:**
- Provided step-by-step guidance throughout the task.
- Helped explain Recharts and its chart components.
- Provided component and test code that I integrated and tested locally.
- Assisted with understanding and resolving dependency errors.
- Helped explain the testing process.
- Assisted with understanding and preparing the research documentation.

**Result:**
The DecadeChart displays saved movies grouped by release decade
along with their average TMDB ratings. Both required automated
tests passed, and the chart was verified on the /stats page.

### #18 - M4 summary tiles on the My Stats page
- **Date:** 2026-12-16
- **Member:** Mariyam Sohail
- **Tool / model:** Claude (`free`), used through the Claude app
- **Files:**
  - New: `app/src/components/SummaryTiles.css`, `app/src/components/SummaryTiles.test.jsx`,
    `docs/m4/mariyam.md`
  - Edited: `app/src/components/SummaryTiles.jsx` (replaced the placeholder)
- **Prompt (verbatim):** "Ok so let's do it now" (after sharing `App.jsx`, `StatsPage.jsx`,
  `DecadeChart.jsx`, and `src/utils/stats.js`), and "do it for me" (for the AI-USAGE fix and
  `docs/m4/mariyam.md`). Other messages were screenshots and short questions.
- **What it produced & what I changed:** The assistant read the existing `StatsPage` and the
  `summarize()` helper in `utils/stats.js` (already written), and built the `SummaryTiles`
  component to display its four numbers: saved movies, reviews written, average review, and
  top genre. "None yet" shows when there is no data. It also drafted my research note, which
  I read before committing. I added the files, ran `npm install` (Recharts was missing
  locally), and checked `/stats` in the browser with no data and with saved movies.
  `npm test` passes (210 tests).