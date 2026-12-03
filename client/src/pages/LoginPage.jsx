import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (user) {
    return <Navigate to="/" replace />
  }

  const redirectTarget = location.state?.from && location.state.from !== '/login' ? location.state.from : '/'

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    setLoading(true)
    setError('')

    const { error: signInError } = await signIn({ email, password })

    setLoading(false)

    if (signInError) {
      setError(signInError.message || 'Invalid email or password.')
      return
    }

    navigate(redirectTarget, { replace: true })
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand-row">
          <div className="app-badge">TC</div>
          <div>
            <span className="eyebrow">TeamConnect · Ink &amp; Terracotta</span>
            <h2>Sign in to start working</h2>
          </div>
        </div>

        <div className="auth-notice">
          <LockKeyhole size={16} />
          <span>Authentication is required before accessing tasks, files, or team chat.</span>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            User Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button type="submit" className="primary-btn auth-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Login to TeamConnect'}
          </button>
        </form>

        <p className="switch-link">
          New to TeamConnect? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  )
}
