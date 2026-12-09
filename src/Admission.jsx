import { useState } from 'react'
import { functions } from './appwrite'
import './Admission.css'

const TUITION = 25000

export default function Admission() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    paymentReference: '',
    desiredCohort: ''
  })
  const [proof, setProof] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setSuccess(false)

    if (!proof) {
      setMessage('Please upload your payment proof.')
      return
    }

    if (!['image/jpeg', 'image/png', 'application/pdf'].includes(proof.type)) {
      setMessage('Upload a JPG, PNG or PDF file.')
      return
    }

    if (proof.size > 5 * 1024 * 1024) {
      setMessage('Your payment proof must not exceed 5 MB.')
      return
    }

    setLoading(true)

    try {
      const proofBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result).split(',')[1])
        reader.onerror = () => reject(new Error('Could not read your payment proof.'))
        reader.readAsDataURL(proof)
      })

      const payload = {
        ...form,
        paymentAmount: TUITION,
        proofType: proof.type,
        proofName: proof.name,
        proofBase64
      }

      const execution = await functions.createExecution({
        functionId: 'bdh-admission-handler',
        body: JSON.stringify(payload),
        async: false,
        method: 'POST',
        headers: { 'content-type': 'application/json' }
      })

      const result = JSON.parse(execution.responseBody || '{}')

      if (execution.responseStatusCode < 200 ||
          execution.responseStatusCode >= 300 ||
          !result.success) {
        throw new Error(result.message || 'Your application could not be submitted.')
      }

      setSuccess(true)
      setMessage(result.message)
      setForm({
        fullName: '',
        email: '',
        phone: '',
        paymentReference: '',
        desiredCohort: ''
      })
      setProof(null)
      event.target.reset()

    } catch (error) {
      console.error('Admission submission error:', error)
      setMessage(error.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admission-page">
      <header className="admission-header">
        <div className="admission-brand">
          <div className="admission-logo">BDH</div>
          <div>
            <strong>BDH ACADEMY</strong>
            <span>BLOCKCHAIN DOMINION HUB</span>
          </div>
        </div>
        <a href="/">Student Login</a>
      </header>

      <section className="admission-hero">
        <span>ADMISSIONS ARE OPEN</span>
        <h1>Begin Your Blockchain Journey.</h1>
        <p>Build practical knowledge, develop your skills and grow with BDH Academy.</p>
      </section>

      <div className="admission-container">
        <section className="payment-card">
          <span className="admission-label">PROGRAMME TUITION</span>
          <h2>₦25,000</h2>
          <p>Complete your bank transfer using the account details below.</p>

          <div className="payment-details">
            <div><span>Bank / Wallet</span><strong>OPay</strong></div>
            <div><span>Account Number</span><strong>7079508291</strong></div>
            <div><span>Account Name</span><strong>Jerry Sunday Wambai</strong></div>
          </div>

          <p className="payment-note">
            Upload your transfer receipt when completing the application.
            Your payment will be verified by the academy administrator.
          </p>
        </section>

        <section className="admission-form-card">
          <span className="admission-label">APPLICATION FORM</span>
          <h2>Apply to BDH Academy</h2>
          <p className="form-intro">Enter your details exactly as provided during payment.</p>

          <form onSubmit={handleSubmit}>
            <label>
              Full Name
              <input name="fullName" value={form.fullName} onChange={updateField}
                placeholder="Your full name" maxLength="150" required />
            </label>

            <label>
              Email Address
              <input type="email" name="email" value={form.email} onChange={updateField}
                placeholder="you@example.com" maxLength="254" required />
            </label>

            <label>
              Phone Number
              <input type="tel" name="phone" value={form.phone} onChange={updateField}
                placeholder="Your active phone number" maxLength="25" required />
            </label>

            <label>
              Payment Reference
              <input name="paymentReference" value={form.paymentReference}
                onChange={updateField} placeholder="Transfer reference or session ID"
                maxLength="100" required />
            </label>

            <label>
              Preferred Cohort (Optional)
              <input name="desiredCohort" value={form.desiredCohort}
                onChange={updateField} placeholder="e.g. Cohort 4" maxLength="50" />
            </label>

            <label>
              Payment Proof (JPG, PNG or PDF; maximum 5 MB)
              <input type="file" accept=".jpg,.jpeg,.png,.pdf"
                onChange={event => setProof(event.target.files?.[0] || null)} required />
            </label>

            {proof && <p className="selected-proof">Selected: {proof.name}</p>}

            {message && (
              <div className={success ? 'admission-message success' : 'admission-message error'}
                role="status">
                {message}
              </div>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Submitting Application...' : 'Submit Application'}
            </button>
          </form>

          <p className="verification-note">
            Submission does not mean automatic admission. Your payment must first
            be verified and approved by the academy administrator.
          </p>
        </section>
      </div>

      <footer className="admission-footer">
        <strong>BDH ACADEMY</strong>
        <span>Gwagwalada, FCT Abuja</span>
        <span>jerryswambai@gmail.com</span>
        <span>© {new Date().getFullYear()} BDH Academy</span>
      </footer>
    </main>
  )
}
