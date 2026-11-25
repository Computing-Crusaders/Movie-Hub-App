
import AuthNotice from './AuthNotice'
import { useAuth } from '../hooks/useAuth'
import './Navbar.css'
import UserMenu from './UserMenu'
import { Link } from 'react-router-dom'
import Logo from './Logo'

function Navbar() {
  const { user, loading } = useAuth()

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <Link to="/" className="brand">
          <Logo />
        </Link>

        <div className="navbar-end">
          <ul className="nav-links">
            <li>
              <Link to="/">Browse</Link>
            </li>
            <li>
              <Link to="/watchlist">Watchlist</Link>
            </li>
          </ul>

          <UserMenu />

          {!loading && !user && (
            <div className="auth-links">
              <Link to="/login" className="auth-link">
                Log in
              </Link>
              <Link to="/login?mode=create" className="auth-link auth-link-primary">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>

      <AuthNotice />
    </header>
  )
}

export default Navbar
