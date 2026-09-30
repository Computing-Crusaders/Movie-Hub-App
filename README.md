# Screenplay Hottakes (Movie Recommendation & Rating Web Application)

## Table of Contents
- [***Topic***](#1-topic)
- [***Data Source***](#2-data-source)
- [***Comparators***](#3-comparators)
- [***Scaled Feature Plan***](#4-scaled-feature-plan)
- [***Wireframes***](#5-wireframes)
- [***Software Demonstration Video***](#software-demonstration-video)
- [***Author(s)***](#authors)

## 1. Topic
Our project is a movie discovery and tracking web application powered by the TMDB API. It is intended for users who want an easy way to browse movies, search for specific titles, filter and sort results, view detailed movie information, save movies to a personal list, and record their own ratings or reviews. The application will use a movie-themed visual design and will focus on making movie discovery simple, responsive, and easy to navigate.

### Project Contributor(s)
- Mariyam Sohail
- David Zajac
- Tobenna Nnaobi
- Swhaib Sudaad
- Krisha Kandoi

## 2. Data Source

### API
Our application will use The Movie Database (TMDB) API.

Base API URL: `https://api.themoviedb.org/3`

### Planned Endpoints

- Popular movies: `/movie/popular`
- Movie search: `/search/movie`
- Movie details: `/movie/{movie_id}`
- Movie genres: `/genre/movie/list`
- Movie discovery, filtering, and sorting: `/discover/movie`

### Sample Response

```json
{
  "poster_path": "/IfB9hy4JH1eH6HEfIgIGORXi5h.jpg",
  "overview": "Jack Reacher must uncover the truth behind a major government conspiracy...",
  "release_date": "2016-10-19",
  "genre_ids": [53, 28, 80, 18, 9648],
  "id": 343611,
  "title": "Jack Reacher: Never Go Back",
  "backdrop_path": "/4ynQYtSEuU5hyipcGkfD6ncwtwz.jpg",
  "popularity": 26.818468,
  "vote_average": 4.19
}
```

### Fields We Plan to Use

From movie collection/search responses:

- `id`
- `title`
- `overview`
- `poster_path`
- `backdrop_path`
- `release_date`
- `vote_average`
- `genre_ids`
- `popularity`

From individual movie detail responses:

- `runtime`
- `genres`

## 3. Comparators

### IMDb

IMDb is a large entertainment database that allows users to search for movies and view information such as release dates, cast members, ratings, reviews, and other production details. Like our application, IMDb provides movie discovery and detailed movie information. Our application will have a smaller and more focused scope, emphasizing simple movie discovery, personal watchlists, filtering, and user ratings rather than providing the extensive entertainment-industry information available on IMDb.

### Letterboxd

Letterboxd is a movie-focused social platform where users can track films they have watched, create watchlists, rate and review movies, and interact with other users. Our application will share some personal tracking features, including saved movies and personal ratings or reviews. However, our application will focus primarily on movie discovery and individual movie tracking rather than the larger social-networking features of Letterboxd.

### TMDB

The Movie Database is a large community-supported movie and television database that provides searchable entertainment information, images, ratings, and metadata. TMDB will also serve as the API data source for our application. Our project will differ by presenting selected TMDB movie data through our own simplified interface and combining it with user-specific features such as a watchlist and personal ratings.

### How Our Application Will Differ

Our application will combine movie discovery and personal movie tracking within a simplified, course-sized experience. Rather than trying to reproduce the large amount of information available on IMDb or the extensive social features of Letterboxd, our project will focus on searching, filtering, sorting, viewing movie details, maintaining a personal watchlist, and recording ratings or reviews in an accessible and responsive interface.

## 4. Scaled Feature Plan

### Baseline Features

As a group, we will implement the required baseline functionality for the project, including:

- Loading movie data from the TMDB API
- Search, filter, and sort functionality
- A routed movie detail view
- Persisted user state using `localStorage`
- At least one controlled form
- Multiple application routes
- Responsive and accessible design
- Loading, error, and empty states
- Automated tests for selected logic and components
- Deployment to a public URL

### Member 1 – Movie Search and Results
Owner: **David Zajac**

This member will own the movie search feature. Their slice will include the search input, search state, TMDB movie search requests, displaying matching results, and handling no-results or empty states.

### Member 2 – Movie Detail View
Owner: **Mariyam Sohail**

This member will own the movie detail experience. Their slice will include the routed detail page, retrieving the selected movie by ID, and displaying information such as the poster, title, overview, release date, genres, runtime, and TMDB rating.

### Member 3 – Watchlist / Saved Movies
Owner: **Krisha Kandoi**

This member will own the saved-movie feature. Their slice will allow users to add and remove movies from a watchlist or favourites list and persist that state using `localStorage`. It will also include a dedicated view or route for saved movies.

### Member 4 – Filtering and Sorting
Owner: **Tobenna Nnaobi**

This member will own the filtering and sorting experience. Their slice will allow users to refine movie results by criteria such as genre and sort them by options such as popularity, release date, or rating.

### Member 5 – Personal Rating / Review Form
Owner: **Swhaib Sudaad**

This member will own the personal rating and review feature. Their slice will include a controlled form that allows users to rate a movie and optionally leave a short review or note, with the submitted data persisted locally.

## 5. Wireframes

The following wireframes illustrate the planned layout and structure of the application.

These wireframes are intentionally low-fidelity and shown in grayscale to focus on page structure, content placement, and navigation. The static prototype uses a simple dark movie-themed visual style, while later milestones may further develop the colour palette, typography, and overall styling.

The Milestone 1 static prototype includes a movie browse page, movie detail page, and saved-movies/watchlist page.

### Desktop Movie Browse Page

![Desktop Browse Wireframe](wireframes/browse-desktop.png)

This wireframe shows the main desktop browsing experience, including navigation, a search bar, genre filters, sorting controls, and a grid of movie cards.

### Mobile / Narrow Movie Browse Page

![Mobile Browse Wireframe](wireframes/browse-mobile.png)

This wireframe shows how the movie browsing interface will adapt to smaller screens, including stacked controls and a narrower movie-card layout.

### Movie Detail Page

![Movie Detail Wireframe](wireframes/movie-detail.png)

This wireframe shows the detailed view for an individual movie, including the poster, title, release information, genres, runtime, TMDB rating, overview, watchlist control, and rating/review section.

### Saved Movies / Watchlist Page

![Watchlist Wireframe](wireframes/watchlist.png)

This wireframe shows the user's saved movie collection, including saved movie cards, category filters, remove controls, and an empty-state concept.

## Software Demonstration Video

## Author(s)
- Mariyam Sohail
- David Zajac
- Tobenna Nnaobi
- Swhaib Sudaad
- Krisha Kandoi

Copyright &copy; 2026. All Rights Reserved.