// AI-assisted - see AI-USAGE.md #5
import './Logo.css'

// MovieHub logo: a small film-frame mark next to the site name. The mark is decorative
// (aria-hidden) because the visible text already names the site.
function Logo() {
  return (
    <span className="logo">
      <svg
        className="logo-mark"
        width="32"
        height="32"
        viewBox="0 0 32 32"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="moviehub-logo-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7c3aed" />
            <stop offset="1" stopColor="#c084fc" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#moviehub-logo-gradient)" />
        <g fill="#ffffff" fillOpacity="0.55">
          <rect x="3" y="5" width="3" height="3" rx="0.8" />
          <rect x="3" y="14.5" width="3" height="3" rx="0.8" />
          <rect x="3" y="24" width="3" height="3" rx="0.8" />
          <rect x="26" y="5" width="3" height="3" rx="0.8" />
          <rect x="26" y="14.5" width="3" height="3" rx="0.8" />
          <rect x="26" y="24" width="3" height="3" rx="0.8" />
        </g>
        <path d="M13 10.5v11l9-5.5z" fill="#ffffff" />
      </svg>
      <span className="logo-text">MovieHub</span>
    </span>
  )
}

export default Logo
