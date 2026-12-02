import AuthNotice from './AuthNotice'
import { useAuth } from '../hooks/useAuth'
import './Navbar.css'
import UserMenu from './UserMenu'
import { Link } from 'react-router-dom'
import Logo from './Logo'

function Navbar({ onBrowse }) {
  // AI-assisted - see AI-USAGE.md #9
  const { user, loading } = useAuth()

  function handleBrowseClick(event) {
    event.preventDefault()
    onBrowse()
  }

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <a href="/" className="brand" onClick={handleBrowseClick}>
          <Logo />
        </a>

        <div className="navbar-end">
          <ul className="nav-links">
            <li>
              <a href="/" onClick={handleBrowseClick}>Browse</a>
            </li>
            <li>
              <Link to="/watchlist">Watchlist</Link>
              </li>
            <li>
              <Link to="/stats">Stats</Link>
            </li>

          </ul>

          <UserMenu />

          {!loading && !user && (
            <div className="auth-links">
              <Link to="/login" className="auth-link">Log in</Link>
              <Link to="/login?mode=create" className="auth-link auth-link-primary">Sign up</Link>
            </div>
          )}
        </div>
      </nav>

      <AuthNotice />
    </header>
  )
}

export default Navbar