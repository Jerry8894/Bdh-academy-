import { useEffect, useState } from 'react'
import { getStudentAttendance } from './applicationService'
import './Lessons.css'

export default function StudentAttendance() {
  const [records, setRecords] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStudentAttendance()
      .then(result => setRecords(result.records || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const present = records.filter(r => String(r.attendanceStatus).toLowerCase() === 'present').length

  return <div className="lessons-page">
    <div className="lessons-intro"><div><span className="section-label">STUDENT PORTAL</span><h1>My Attendance</h1><p>Track your class attendance records.</p></div><div className="lessons-symbol">BDH</div></div>
    {loading ? <div className="lessons-empty">Loading attendance...</div> :
      error ? <div className="lessons-empty">{error}</div> :
      records.length === 0 ? <div className="lessons-empty"><h2>No attendance records yet</h2><p>Your attendance will appear here after your coach records it.</p></div> :
      <>
        <article className="lesson-card"><h2>{present} / {records.length} Present</h2><p>Attendance records: {records.length}</p></article>
        <div className="lessons-list">{records.map(r => <article className="lesson-card" key={r.$id}>
          <h2>{r.sessionTitle || 'Class session'}</h2>
          <p><strong>Date:</strong> {r.sessionDate || 'Not specified'}</p>
          <p><strong>Status:</strong> {r.attendanceStatus || 'Not specified'}</p>
          {r.notes && <p><strong>Note:</strong> {r.notes}</p>}
        </article>)}</div>
      </>}
  </div>
}
