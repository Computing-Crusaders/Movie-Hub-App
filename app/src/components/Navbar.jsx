import AuthPanel from './AuthPanel'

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

        <ul className="nav-links">
          <li>
            <a href="/" onClick={handleBrowseClick}>Browse</a>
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