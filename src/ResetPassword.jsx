import { useState } from 'react'
import { account } from './appwrite'
import './Auth.css'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (password.length < 8) {
      setMessage('Your password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('The passwords do not match.')
      return
    }

    const params = new URLSearchParams(window.location.search)
    const userId = params.get('userId')
    const secret = params.get('secret')

    if (!userId || !secret) {
      setMessage('This recovery link is incomplete or invalid. Request a new password reset email.')
      return
    }

    setLoading(true)

    try {
      await account.updateRecovery(userId, secret, password, confirmPassword)
      setSuccess(true)
      setMessage('Your password has been changed successfully. You can now sign in.')
    } catch (error) {
      setMessage(error.message || 'Password reset failed. Please request a new recovery link.')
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
          <h1>{success ? 'Password updated.' : 'Create new password.'}</h1>
          <p>
            {success
              ? 'Your account is ready for sign in.'
              : 'Enter and confirm your new password below.'}
          </p>
        </div>

        {!success && (
          <form onSubmit={handleSubmit}>
            <label>New password</label>
            <input
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <label>Confirm new password</label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />

            {message && <div className="auth-message">{message}</div>}

            <button className="auth-submit" disabled={loading}>
              {loading ? 'Updating password...' : 'Update password'}
            </button>
          </form>
        )}

        {success && <div className="auth-message">{message}</div>}

        {success && (
          <button
            className="auth-submit"
            onClick={() => window.location.href = '/'}
          >
            Return to sign in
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
