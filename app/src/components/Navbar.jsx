import AuthPanel from './AuthPanel'
import UserMenu from './UserMenu'
import { Link } from 'react-router-dom'
import Logo from './Logo'

function Navbar({ onBrowse }) {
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

          </ul>

          <UserMenu />
        </div>
      </nav>

      <AuthPanel />
    </header>
  )
}

export default Navbar