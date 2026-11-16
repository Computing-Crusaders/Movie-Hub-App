// AI-assisted - see AI-USAGE.md #2
import { useState } from 'react'
import './TmdbAttribution.css'

// Required TMDB attribution. The logo is optional here: save an approved TMDB logo as
// app/public/images/tmdb-logo.svg and it appears automatically; the text is always shown.
export const TMDB_LOGO_SRC = '/images/tmdb-logo.svg'

function TmdbAttribution() {
  const [logoFailed, setLogoFailed] = useState(false)

  return (
    <footer className="tmdb-attribution">
      {!logoFailed && (
        <img
          className="tmdb-attribution-logo"
          src={TMDB_LOGO_SRC}
          alt="TMDB logo"
          onError={() => setLogoFailed(true)}
        />
      )}
      <p>
        This product uses the TMDB API but is not endorsed or certified by{' '}
        <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
          TMDB
        </a>
        .
      </p>
    </footer>
  )
}

export default TmdbAttribution
