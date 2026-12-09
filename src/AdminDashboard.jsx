import { useEffect, useState } from 'react'
import './AdminDashboard.css'
import { getApplications, reviewApplication, getPaymentProof, createRegistrationLink, getManagementRecords, createManagementRecord, updateManagementRecord, deleteManagementRecord } from './applicationService'
import AdminManagement from './AdminManagement'

const menu = [
  { name: 'Overview', icon: '▦' },
  { name: 'Applications', icon: '▣' },
  { name: 'Students', icon: '◎' },
  { name: 'Cohorts', icon: '▥' },
  { name: 'Lessons', icon: '▤' },
  { name: 'Assignments', icon: '✎' },
  { name: 'Submissions', icon: '▧' },
  { name: 'Attendance', icon: '◷' },
  { name: 'Announcements', icon: '◉' },
]

function AdminDashboard({ user, onLogout }) {
  const [active, setActive] = useState('Overview')
  const [applications, setApplications] = useState([])
  const [cohorts, setCohorts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [total, setTotal] = useState(0)
  const [overviewStats, setOverviewStats] = useState({ students: '—', applications: '—', cohorts: '—', submissions: '—' })
  const [overviewLoading, setOverviewLoading] = useState(false)
  const [overviewError, setOverviewError] = useState('')
  const [selectedCohorts, setSelectedCohorts] = useState({})
  const [adminNotes, setAdminNotes] = useState({})
  const [reviewingId, setReviewingId] = useState('')
  const [proofLoadingId, setProofLoadingId] = useState('')
  const [registrationLoadingId, setRegistrationLoadingId] = useState('')
  const [registrationLinks, setRegistrationLinks] = useState({})

  async function loadOverview() {
    setOverviewLoading(true)
    setOverviewError('')
    try {
      const [studentsResult, cohortsResult, submissionsResult, applicationsResult] = await Promise.all([
        getManagementRecords('students'),
        getManagementRecords('cohorts'),
        getManagementRecords('submissions'),
        getApplications()
      ])
      const activeCohorts = (cohortsResult.records || []).filter(record =>
        String(record.status || '').toLowerCase() === 'active'
      ).length
      const pendingSubmissions = (submissionsResult.records || []).filter(record =>
        String(record.status || 'submitted').toLowerCase() === 'submitted'
      ).length
      const pendingApplications = (applicationsResult.applications || []).filter(application =>
        String(application.status || '').toLowerCase() === 'pending'
      ).length

      setOverviewStats({
        students: studentsResult.total ?? (studentsResult.records || []).length,
        applications: pendingApplications,
        cohorts: activeCohorts,
        submissions: pendingSubmissions
      })
    } catch (err) {
      console.error('Overview loading error:', err)
      setOverviewError(err.message || 'Unable to load overview statistics.')
    } finally {
      setOverviewLoading(false)
    }
  }

  async function loadApplications() {
    setLoading(true)
    setError('')

    try {
      const result = await getApplications()
      setApplications(result.applications || [])
      setCohorts(result.cohorts || [])
      setTotal(result.total || 0)
    } catch (err) {
      console.error('Applications loading error:', err)
      setError(err.message || 'Unable to load applications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (active === 'Overview') loadOverview()
    if (active === 'Applications') loadApplications()
  }, [active])

  async function handleViewProof(applicationId) {
    const proofWindow = window.open('', '_blank');

    if (!proofWindow) {
      setError('Please allow pop-ups to view payment proofs.');
      return;
    }

    setProofLoadingId(applicationId);
    setError('');

    try {
      const result = await getPaymentProof(applicationId);
      const bytes = Uint8Array.from(
        atob(result.proofBase64),
        character => character.charCodeAt(0)
      );

      const blob = new Blob([bytes], { type: result.mimeType });
      const fileUrl = URL.createObjectURL(blob);

      proofWindow.location.href = fileUrl;
    } catch (err) {
      proofWindow.close();
      setError(err.message || 'Unable to open payment proof.');
    } finally {
      setProofLoadingId('');
    }
  }

  async function handleReview(applicationId, action) {
    const assignedCohort = selectedCohorts[applicationId] || '';
    const adminNote = adminNotes[applicationId] || '';

    if (action === 'approve' && !assignedCohort) {
      setError('Please select a cohort before approving.');
      return;
    }

    const confirmed = window.confirm(
      action === 'approve'
        ? 'Approve this application and assign the selected cohort?'
        : 'Reject this application?'
    );

    if (!confirmed) return;

    setReviewingId(applicationId);
    setError('');

    try {
      await reviewApplication(applicationId, action, assignedCohort, adminNote);
      await loadApplications();
    } catch (err) {
      setError(err.message || 'Unable to review this application.');
    } finally {
      setReviewingId('');
    }
  }

  async function handleCreateRegistrationLink(applicationId) {
    setRegistrationLoadingId(applicationId)
    setError('')

    try {
      const result = await createRegistrationLink(applicationId)
      setRegistrationLinks(previous => ({
        ...previous,
        [applicationId]: result.registrationUrl
      }))
    } catch (err) {
      setError(err.message || 'Unable to generate registration link.')
    } finally {
      setRegistrationLoadingId('')
    }
  }

  function formatDate(value) {
    if (!value) return '—'
    return new Date(value).toLocaleString('en-NG')
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-logo">BDH</div>
          <div>
            <h2>BDH ACADEMY</h2>
            <span>Administration Portal</span>
          </div>
        </div>

        <div className="admin-menu-label">MANAGEMENT</div>

        <nav className="admin-nav">
          {menu.map((item) => (
            <button
              key={item.name}
              className={active === item.name ? 'admin-nav-item active' : 'admin-nav-item'}
              onClick={() => setActive(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-user-card">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>BDH Academy</span>
            </div>
          </div>

          <button className="admin-logout" onClick={onLogout}>
            ↪ Sign out
          </button>
          <p>© 2026 BDH Academy</p>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>BDH ACADEMY / ADMINISTRATION</span>
            <h2>{active}</h2>
          </div>

          <div className="admin-account">
            <div className="admin-avatar">A</div>
            <div>
              <strong>{user?.name || 'Administrator'}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
        </header>

        {active === 'Overview' ? (
          <div className="admin-content">
            <section className="admin-welcome">
              <div>
                <span>ADMINISTRATION CONTROL CENTRE</span>
                <h1>Welcome back, {user?.name?.split(' ')[0] || 'Coach'}.</h1>
                <p>Manage your academy, students, cohorts and learning activities from one place.</p>
              </div>
              <div className="admin-welcome-mark">BDH</div>
            </section>

            <section className="admin-stats">
              {[
                ['Total Students', overviewStats.students, '◎'],
                ['Pending Applications', overviewStats.applications, '▣'],
                ['Active Cohorts', overviewStats.cohorts, '▥'],
                ['Pending Submissions', overviewStats.submissions, '▧'],
              ].map(([label, value, icon]) => (
                <div className="admin-stat-card" key={label}>
                  <span>{icon}</span>
                  <p>{label}</p>
                  <h2>{value}</h2>
                  <small>{overviewLoading ? 'Updating...' : 'Live Appwrite data'}</small>
                </div>
              ))}
            </section>
            {overviewError && <div className="applications-error">{overviewError}</div>}

            <section className="admin-panel">
              <div>
                <span className="admin-section-label">QUICK MANAGEMENT</span>
                <h2>Academy operations</h2>
                <p>Choose a section from the sidebar to manage that area of BDH Academy.</p>
              </div>

              <div className="admin-quick-links">
                {['Applications', 'Students', 'Cohorts', 'Lessons'].map((name) => (
                  <button key={name} onClick={() => setActive(name)}>
                    {name} <span>→</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="admin-notice">
              <strong>Administrator account</strong>
              <p>Signed in as {user?.email}. This account has passed the BDH Administrators team membership check.</p>
            </section>
          </div>
        ) : active === 'Applications' ? (
          <div className="admin-content">
            <section className="admin-panel">
              <div className="applications-heading">
                <div>
                  <span className="admin-section-label">ADMISSION MANAGEMENT</span>
                  <h2>Admission applications</h2>
                  <p>Total applications: {total}</p>
                </div>
                <button
                  className="applications-refresh"
                  onClick={loadApplications}
                  disabled={loading}
                >
                  {loading ? 'Loading...' : '↻ Refresh'}
                </button>
              </div>

              {loading && <p>Loading applications...</p>}

              {error && (
                <div className="applications-error">
                  {error}
                  <button onClick={loadApplications}>Try again</button>
                </div>
              )}

              {!loading && !error && applications.length === 0 && (
                <p>No admission applications found.</p>
              )}

              {!loading && applications.length > 0 && (
                <div className="applications-list">
                  {applications.map((application) => (
                    <article className="application-card" key={application.$id}>
                      <div className="application-card-heading">
                        <div>
                          <h3>{application.fullName}</h3>
                          <span>{application.email}</span>
                        </div>
                        <span className={`application-status ${application.status}`}>
                          {application.status}
                        </span>
                      </div>

                      <div className="application-details">
                        <p><strong>Phone:</strong> {application.phone}</p>
                        <p><strong>Payment:</strong> ₦{Number(application.paymentAmount || 0).toLocaleString('en-NG')}</p>
                        <p><strong>Reference:</strong> {application.paymentReference}</p>
                        <p><strong>Desired cohort:</strong> {application.desiredCohort || 'Not specified'}</p>
                        <p><strong>Submitted:</strong> {formatDate(application.submittedAt)}</p>
                        <p><strong>Proof:</strong> Uploaded (private file)</p>
                        <button
                          type="button"
                          onClick={() => handleViewProof(application.$id)}
                          disabled={proofLoadingId === application.$id}
                        >
                          {proofLoadingId === application.$id ? 'Opening proof...' : 'View Payment Proof'}
                        </button>
                      </div>

                      {application.adminNote && (
                        <p><strong>Admin note:</strong> {application.adminNote}</p>
                      )}
        
              {application.status === 'pending' && (
                <div className="application-review-controls">
                  <label>Assign cohort</label>
                  <select
                    value={selectedCohorts[application.$id] || ''}
                    onChange={(e) => setSelectedCohorts({
                      ...selectedCohorts,
                      [application.$id]: e.target.value
                    })}
                  >
                    <option value="">Select a cohort</option>
                    {cohorts.map((cohort) => (
                      <option key={cohort.$id} value={cohort.$id}>
                        {cohort.name} ({cohort.code})
                      </option>
                    ))}
                  </select>

                  <textarea
                    rows="2"
                    placeholder="Optional admin note"
                    value={adminNotes[application.$id] || ''}
                    onChange={(e) => setAdminNotes({
                      ...adminNotes,
                      [application.$id]: e.target.value
                    })}
                  />

                  <div className="application-review-buttons">
                    <button
                      onClick={() => handleReview(application.$id, 'approve')}
                      disabled={reviewingId === application.$id || cohorts.length === 0}
                    >
                      {reviewingId === application.$id ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                      onClick={() => handleReview(application.$id, 'reject')}
                      disabled={reviewingId === application.$id}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              )}
            {application.status === 'approved' && (
            <div className="registration-link-section">
              <button
                type="button"
                onClick={() => handleCreateRegistrationLink(application.$id)}
                disabled={registrationLoadingId === application.$id}
              >
                {registrationLoadingId === application.$id
                  ? "Generating link..."
                  : registrationLinks[application.$id]
                    ? "Generate New Registration Link"
                    : "Generate Registration Link"}
              </button>
              {registrationLinks[application.$id] && (
                <div>
                  <p><strong>Registration link:</strong></p>
                  <input type="text" readOnly value={registrationLinks[application.$id]} />
                  <button type="button" onClick={() => navigator.clipboard.writeText(registrationLinks[application.$id])}>
                    Copy Registration Link
                  </button>
                </div>
              )}
            </div>
          )}
          </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          <AdminManagement active={active} />
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
