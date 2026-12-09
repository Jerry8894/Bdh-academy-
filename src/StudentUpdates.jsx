import { useEffect, useState } from 'react'
import {
  getStudentAssignments,
  getStudentAnnouncements,
  getStudentSubmissions,
  submitStudentAssignment
} from './applicationService'
import './Lessons.css'

function StudentUpdates({ type }) {
  const [records, setRecords] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [answers, setAnswers] = useState({})
  const [files, setFiles] = useState({})
  const [sending, setSending] = useState('')
  const [message, setMessage] = useState('')

  const isAssignments = type === 'assignments'
  const heading = isAssignments ? 'My Assignments' : 'Announcements'

  async function loadRecords() {
    const result = isAssignments
      ? await getStudentAssignments()
      : await getStudentAnnouncements()
    setRecords(result.records || [])
    if (isAssignments) {
      const submitted = await getStudentSubmissions()
      setSubmissions(submitted.records || [])
    }
  }

  useEffect(() => {
    loadRecords()
      .catch(err => setError(err.message || 'Unable to load records.'))
      .finally(() => setLoading(false))
  }, [isAssignments])

  async function handleSubmit(assignmentId) {
    const answerText = answers[assignmentId] || ''
    const file = files[assignmentId]
    if (!answerText.trim() && !file) {
      setMessage('Write your answer or attach a PDF first.')
      return
    }

    setSending(assignmentId)
    setMessage('')
    try {
      let fileBase64 = ''
      if (file) {
        if (file.type !== 'application/pdf' || file.size > 5 * 1024 * 1024) {
          throw new Error('Please select a PDF not larger than 5MB.')
        }
        fileBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result).split(',')[1])
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
      }
      await submitStudentAssignment({
        assignmentId,
        answerText,
        fileBase64,
        fileName: file?.name || ''
      })
      setAnswers(old => ({ ...old, [assignmentId]: '' }))
      setFiles(old => ({ ...old, [assignmentId]: null }))
      await loadRecords()
      setMessage('Assignment submitted successfully.')
    } catch (err) {
      setMessage(err.message || 'Submission failed.')
    } finally {
      setSending('')
    }
  }

  return (
    <div className="lessons-page">
      <div className="lessons-intro">
        <div><span className="section-label">STUDENT PORTAL</span><h1>{heading}</h1>
          <p>{isAssignments ? 'View your tasks and submit your answers.' : 'Stay updated with the latest academy news.'}</p>
        </div><div className="lessons-symbol">BDH</div>
      </div>
      {message && <div className="lesson-card"><p>{message}</p></div>}
      {loading ? <div className="lessons-empty"><h2>Loading...</h2></div> :
        error ? <div className="lessons-empty"><h2>Unable to load {heading.toLowerCase()}</h2><p>{error}</p></div> :
        records.length === 0 ? <div className="lessons-empty"><h2>{isAssignments ? 'No assignments yet' : 'No announcements yet'}</h2><p>{isAssignments ? 'Published assignments for your cohort will appear here.' : 'Academy announcements will appear here.'}</p></div> :
        <div className="lessons-list">
          {records.map(record => {
            const latest = submissions.filter(s => s.assignmentId === record.$id).sort((a,b) => (b.attemptNumber || 0) - (a.attemptNumber || 0))[0]
            return <article className="lesson-card" key={record.$id}>
              <span>{isAssignments ? 'ASSIGNMENT' : 'ACADEMY ANNOUNCEMENT'}</span>
              <h2>{record.title}</h2>
              {isAssignments ? <>
                <p>{record.instructions}</p>
                {record.dueAt && <p><strong>Due:</strong> {new Date(record.dueAt).toLocaleString()}</p>}
                {record.maxScore != null && <p><strong>Maximum score:</strong> {record.maxScore}</p>}
                {latest && <div><p><strong>Submission status:</strong> {latest.status || 'Submitted'}</p>
                  {latest.score != null && <p><strong>Score:</strong> {latest.score}</p>}
                  {latest.feedback && <p><strong>Feedback:</strong> {latest.feedback}</p>}
                  <p><strong>Attempt:</strong> {latest.attemptNumber || 1}</p></div>}
                <label>Your answer</label>
                <textarea rows="5" value={answers[record.$id] || ''} onChange={e => setAnswers(old => ({ ...old, [record.$id]: e.target.value }))} placeholder="Type your answer here..." style={{width:'100%',padding:12,marginTop:8,marginBottom:12}} />
                <label>Attach PDF (optional, maximum 5MB)</label>
                <input type="file" accept="application/pdf,.pdf" onChange={e => setFiles(old => ({ ...old, [record.$id]: e.target.files?.[0] || null }))} style={{display:'block',margin:'10px 0 16px'}} />
                <button disabled={sending === record.$id} onClick={() => handleSubmit(record.$id)}>{sending === record.$id ? 'Submitting...' : 'Submit assignment'}</button>
              </> : <>
                <p>{record.message}</p>
                {record.publishedAt && <p><strong>Published:</strong> {new Date(record.publishedAt).toLocaleString()}</p>}
              </>}
            </article>
          })}
        </div>}
    </div>
  )
}
export default StudentUpdates
