import { useState } from 'react'
import { functions } from './appwrite'
import './Register.css'

export default function Register() {
  const token = new URLSearchParams(window.location.search).get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [admissionNumber, setAdmissionNumber] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setAdmissionNumber('')

    if (!token) {
      setMessage('Registration link is missing or invalid. Contact the academy administrator.')
      return
    }

    if (password.length < 8) {
      setMessage('Your password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Your passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const execution = await functions.createExecution({
        functionId: 'bdh-admission-handler',
        body: JSON.stringify({ action: 'register', token, password }),
        async: false,
        method: 'POST',
        headers: { 'content-type': 'application/json' }
      })

      const result = JSON.parse(execution.responseBody || '{}')

      if (execution.responseStatusCode < 200 ||
          execution.responseStatusCode >= 300 ||
          !result.success) {
        throw new Error(result.message || 'Registration could not be completed.')
      }

      setAdmissionNumber(result.admissionNumber)
      setMessage(result.message || 'Your registration is complete.')
      setPassword('')
      setConfirmPassword('')
    } catch (error) {
      setMessage(error.message || 'Something went wrong. Please contact the academy.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="register-page">
      <header className="register-header">
        <div className="register-brand">
          <div className="register-logo">BDH</div>
          <div>
            <strong>BDH ACADEMY</strong>
            <span>BLOCKCHAIN DOMINION HUB</span>
          </div>
        </div>
      </header>

      <section className="register-card">
        <span className="register-label">APPROVED APPLICANTS</span>
        <h1>Complete Your Registration</h1>
        <p>Create your password to activate your BDH Academy student account.</p>

        {admissionNumber ? (
          <div className="register-success">
            <h2>Welcome to BDH Academy!</h2>
            <p>Your registration was successful.</p>
            <span>Your admission number</span>
            <strong>{admissionNumber}</strong>
            <a href="/">Proceed to Student Login</a>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>
              Create Password
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                minLength="8"
                maxLength="256"
                autoComplete="new-password"
                required
              />
            </label>

            <label>
              Confirm Password
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Enter your password again"
                maxLength="256"
                autoComplete="new-password"
                required
              />
            </label>

            {message && <div className="register-message">{message}</div>}

            <button type="submit" disabled={loading || !token}>
              {loading ? 'Creating your account...' : 'Complete Registration'}
            </button>
          </form>
        )}

        <div className="register-footer">
          <strong>Learn. Build. Dominate.</strong>
          <p>Need help? Contact the BDH Academy administrator.</p>
        </div>
      </section>
    </main>
  )
}
