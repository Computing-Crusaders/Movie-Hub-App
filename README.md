# MovieHub

MovieHub is a movie discovery and tracking web application developed for **CSCI 3230U Web Application Development**.

The project is being developed incrementally across multiple course milestones. MovieHub is designed to allow users to browse movies, search and filter results, view movie details, maintain a watchlist, and submit personal ratings or reviews.

## Team

- David Zajac
- Mariyam Sohail
- Krisha Kandoi
- Tobenna Nnaobi
- Swhaib S

## Features

The planned application includes:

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

For **Milestone 2**, the React application uses local/mock movie data rather than the live TMDB API.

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

The React version includes or will include:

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

## Running the React Application

After cloning the repository, navigate to the React project directory.

Install the project dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The terminal will display the local development URL for the application.

> **Note:** The exact React project directory and setup instructions may be updated as Milestone 2 development progresses.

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

The `m1` tag identifies the submitted Milestone 1 version.

The `m2` tag will identify the final graded Milestone 2 version once that milestone is complete.

## AI Usage

Any AI-assisted work used in submitted project material is documented according to the course requirements in:

`AI-USAGE.md`

AI-assisted changes should be documented according to the project's course requirements before submission.
