// AI-assisted - see AI-USAGE.md #5
import { Link } from 'react-router-dom'
import './Hero.css'

// Moves the keyboard focus to the search box and scrolls it into view.
function focusSearch() {
  const input = document.getElementById('movie-search')
  if (!input) return

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  input.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
  input.focus({ preventScroll: true })
}

// Landing banner at the top of the home page. It holds the page's single <h1>.
function Hero() {
  return (
    <section className="home-hero" aria-labelledby="home-hero-heading">
      <h1 id="home-hero-heading">Find your next favorite movie</h1>

      <p>
        Browse what's popular, search any title, and save movies to your watchlist.
      </p>

      <div className="home-hero-actions">
        <button type="button" className="home-hero-primary" onClick={focusSearch}>
          Search movies
        </button>

        <Link to="/watchlist" className="home-hero-secondary">
          My watchlist
        </Link>
      </div>
    </section>
  )
}

export default Hero
