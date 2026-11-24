// AI-assisted - see AI-USAGE.md #9
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthPanel from './AuthPanel'
import './LoginPage.css'

// The /login page: the login and create-account forms on a page of their own.
// `/login?mode=create` opens the create-account tab (the navbar "Sign up" button).
function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const initialMode = params.get('mode') === 'create' ? 'create' : 'login'

  return (
    <section className="login-page" aria-labelledby="login-heading">
      <h1 id="login-heading">Log in or create an account</h1>

      <AuthPanel
        key={initialMode}
        initialMode={initialMode}
        showNotice={false}
        onFinished={() => navigate('/')}
      />

      <p className="login-page-guest">
        <Link to="/">Continue browsing without an account</Link>
      </p>
    </section>
  )
}

export default LoginPage
