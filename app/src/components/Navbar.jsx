import AuthPanel from './AuthPanel'

function Navbar() {
  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <a href="/" className="brand">
          MovieHub
        </a>

        <ul className="nav-links">
          <li>
            <a href="/">Browse</a>
          </li>
          <li>
            <a href="#watchlist">Watchlist</a>
          </li>
        </ul>
      </nav>

      <AuthPanel />
    </header>
  )
}

export default Navbar