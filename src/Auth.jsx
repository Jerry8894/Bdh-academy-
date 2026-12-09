import { useState } from 'react'
import { account } from './appwrite'
import './Auth.css'

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      await account.createEmailPasswordSession(email, password)
      const user = await account.get()
      onLogin(user)
    } catch (error) {
      setMessage(error.message || 'Unable to sign in. Check your details.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRecovery(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      await account.createRecovery(
        email,
        `${window.location.origin}/reset-password`
      )
      setMessage('If an account exists for this email, recovery instructions will be sent.')
    } catch (error) {
      setMessage(error.message || 'Unable to start password recovery.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">BDH</div>
          <h2>BDH ACADEMY</h2>
          <p>BLOCKCHAIN DOMINION HUB</p>
        </div>

        <div className="auth-heading">
          <span>STUDENT PORTAL</span>
          <h1>{mode === 'login' ? 'Welcome back.' : 'Reset password.'}</h1>
          <p>
            {mode === 'login'
              ? 'Sign in to continue your learning journey.'
              : 'Enter your registered email to receive a recovery link.'}
          </p>
        </div>

        <form onSubmit={mode === 'login' ? handleLogin : handleRecovery}>
          <label>Email address</label>
          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {mode === 'login' && (
            <>
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="forgot-link"
                onClick={() => {
                  setMode('recovery')
                  setMessage('')
                }}
              >
                Forgot password?
              </button>
            </>
          )}

          {message && <div className="auth-message">{message}</div>}

          <button className="auth-submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign in'
                : 'Send recovery link'}
          </button>
        </form>

        {mode === 'recovery' && (
          <button
            className="back-link"
            onClick={() => {
              setMode('login')
              setMessage('')
            }}
          >
            ← Back to sign in
          </button>
        )}

        <div className="auth-footer">
          <strong>Learn. Build. Dominate.</strong>
          <p>Access is provided by BDH Academy administration.</p>
        </div>
      </div>
    </div>
  )
}
