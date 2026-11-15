// AI-assisted - see AI-USAGE.md #1
import { useAuth } from '../hooks/useAuth'
import './UserMenu.css'

// Top-right of the navbar: who is logged in, plus a Log out button. Renders nothing
// while logged out (the login / create account forms are in AuthPanel).
function UserMenu() {
  const { user, loading, logout } = useAuth()

  if (loading || !user) return null

  return (
    <div className="user-menu">
      <span className="user-menu-name">
        <span className="visually-hidden">Logged in as </span>
        {user.username}
      </span>

      <button type="button" onClick={() => logout()}>
        Log out
      </button>
    </div>
  )
}

export default UserMenu
