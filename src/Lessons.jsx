import { useEffect, useState } from 'react'
import { getStudentLessons, getStudentLessonFile } from './applicationService'
import './Lessons.css'

function Lessons({ student }) {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activePdfUrl, setActivePdfUrl] = useState('')
  const [fileLoading, setFileLoading] = useState('')

  useEffect(() => {
    async function loadLessons() {
      try {
        const result = await getStudentLessons()
        setLessons(result.lessons || [])
      } catch (err) {
        setError(err.message || 'Unable to load lessons.')
      } finally {
        setLoading(false)
      }
    }

    loadLessons()
  }, [])

  async function openLessonPdf(lesson) {
    try {
      setFileLoading(lesson.$id)
      const result = await getStudentLessonFile(lesson.$id)
      const bytes = Uint8Array.from(atob(result.fileBase64), c => c.charCodeAt(0))
      const blob = new Blob([bytes], { type: result.mimeType || 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = result.fileName || 'BDH-Lesson.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 120000)
    } catch (err) {
      setError(err.message || 'Unable to open the lesson PDF.')
    } finally {
      setFileLoading('')
    }
  }

  return (
    <div className="lessons-page">
      <div className="lessons-intro">
        <div>
          <span className="section-label">YOUR LEARNING LIBRARY</span>
          <h1>My Lessons</h1>
          <p>Access your learning materials and follow your training journey.</p>
        </div>
        <div className="lessons-symbol">BDH</div>
      </div>

      <div className="cohort-info">
        <span>YOUR ASSIGNED COHORT</span>
        <strong>{student?.cohortId || 'Not assigned yet'}</strong>
      </div>

      {loading ? (
        <div className="lessons-empty">
          <h2>Loading your lessons...</h2>
        </div>
      ) : error ? (
        <div className="lessons-empty">
          <h2>Unable to load lessons</h2>
          <p>{error}</p>
        </div>
      ) : lessons.length === 0 ? (
        <div className="lessons-empty">
          <div className="lessons-empty-icon">▤</div>
          <h2>No lessons available yet</h2>
          <p>Published lessons for your cohort will appear here.</p>
        </div>
      ) : (
        <div className="lessons-list">
          {lessons.map((lesson) => (
            <article className="lesson-card" key={lesson.$id}>
              <span>LESSON {lesson.lessonOrder || ''}</span>
              <h2>{lesson.title}</h2>
              {lesson.description && <p>{lesson.description}</p>}
              {lesson.content && <p>{lesson.content}</p>}
              {lesson.resourceFileId && (
                <button
                  type="button"
                  onClick={() => openLessonPdf(lesson)}
                  disabled={fileLoading === lesson.$id}
                >
                  {fileLoading === lesson.$id ? 'Opening PDF...' : 'Open lesson PDF'}
                </button>
              )}
              {lesson.telegramLiveLink && (
                <a href={lesson.telegramLiveLink} target="_blank" rel="noreferrer">
                  Join Telegram class
                </a>
              )}
            </article>
          ))}
        </div>
      )}

      {activePdfUrl && (
        <div className="lesson-pdf-viewer">
          <h2>Lesson PDF</h2>
          <button type="button" onClick={() => setActivePdfUrl('')}>Close PDF</button>
          <iframe
            title="Lesson PDF"
            src={activePdfUrl}
            style={{ width: '100%', height: '75vh', border: 'none', marginTop: '12px' }}
          />
        </div>
      )}
    </div>
  )
}

export default Lessons
