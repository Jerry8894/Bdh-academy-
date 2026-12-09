import { useEffect, useState } from 'react'
import { getStudentProfile } from './applicationService'
import './Lessons.css'

export default function StudentProfile() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStudentProfile()
      .then(result => setProfile(result.student || result.profile || result))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const fields = [
    ['Full name', profile?.fullName],
    ['Email address', profile?.email],
    ['Phone number', profile?.phone],
    ['Admission number', profile?.admissionNumber],
    ['Cohort', profile?.cohortName ? `${profile.cohortName}${profile.cohortCode ? ` (${profile.cohortCode})` : ''}` : profile?.cohortId],
    ['Student status', profile?.studentStatus]
  ]

  return <div className="lessons-page">
    <div className="lessons-intro"><div><span className="section-label">STUDENT PORTAL</span><h1>My Profile</h1><p>Your admission and account information.</p></div><div className="lessons-symbol">BDH</div></div>
    {loading ? <div className="lessons-empty">Loading profile...</div> :
      error ? <div className="lessons-empty">{error}</div> :
      <div className="lessons-list"><article className="lesson-card">
        {fields.map(([label, value]) => <p key={label}><strong>{label}:</strong> {value || 'Not available'}</p>)}
      </article></div>}
  </div>
}
