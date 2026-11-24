// AI-assisted - see AI-USAGE.md #9
import { useAuth } from '../hooks/useAuth'
import './AuthPanel.css'

// The short status note ("Logged in successfully.", "Logged out.") that fades away. It lives
// in the navbar so it shows on every page now that the login forms have their own page.
function AuthNotice() {
  const { notice } = useAuth()

  return (
    <div className="auth-panel auth-panel-notice">
      <div className="auth-notice" role="status">
        {notice && <p className="auth-message">{notice}</p>}
      </div>
    </div>
  )
}

export default AuthNotice
