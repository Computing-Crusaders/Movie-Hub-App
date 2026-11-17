import AuthPanel from './AuthPanel'
import UserMenu from './UserMenu'

function Navbar({ onBrowse }) {
  function handleBrowseClick(event) {
    event.preventDefault()
    onBrowse()
  }

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <a href="/" className="brand" onClick={handleBrowseClick}>
          MovieHub
        </a>

        <div className="navbar-end">
          <ul className="nav-links">
            <li>
              <a href="/" onClick={handleBrowseClick}>Browse</a>
            </li>
            <li>
              <a href="/watchlist">Watchlist</a>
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