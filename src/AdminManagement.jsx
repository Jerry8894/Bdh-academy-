import { useEffect, useState } from 'react'
import { ID } from 'appwrite'
import { storage } from './appwrite'
import {
  getManagementRecords,
  createManagementRecord,
  updateManagementRecord,
  deleteManagementRecord
} from './applicationService'

const configs = {
  Students: {
    module: 'students',
    fields: ['phone', 'cohortId', 'studentStatus'],
    labels: { phone: 'Phone', cohortId: 'Cohort', studentStatus: 'Status' }
  },
  Cohorts: {
    module: 'cohorts',
    fields: ['name', 'code', 'description', 'startDate', 'endDate', 'status', 'telegramLink'],
    required: ['name', 'code']
  },
  Lessons: {
    module: 'lessons',
    fields: ['cohortId', 'title', 'description', 'content', 'resourceFileId', 'lessonOrder', 'isPublished', 'scheduledAt', 'telegramLiveLink'],
    required: ['cohortId', 'title']
  },
  Assignments: {
    module: 'assignments',
    fields: ['cohortId', 'title', 'instructions', 'dueAt', 'maxScore', 'attachmentFileId', 'isPublished'],
    required: ['cohortId', 'title', 'instructions', 'dueAt']
  },
  Submissions: {
    module: 'submissions',
    fields: ['score', 'feedback', 'reviewedAt', 'status']
  },
  Attendance: {
    module: 'attendance',
    fields: ['attendanceStatus', 'notes', 'sessionTitle', 'sessionDate']
  },
  Announcements: {
    module: 'announcements',
    fields: ['cohortId', 'title', 'message', 'isPublished'],
    required: ['title', 'message']
  }
}

const labels = {
  name: 'Cohort name',
  code: 'Cohort code',
  description: 'Description',
  startDate: 'Start date',
  endDate: 'End date',
  status: 'Status',
  telegramLink: 'Telegram link',
  phone: 'Phone number',
  cohortId: 'Assigned cohort',
  studentStatus: 'Student status',
  title: 'Title',
  content: 'Lesson content',
  resourceFileId: 'Resource file ID',
  lessonOrder: 'Lesson order',
  isPublished: 'Published',
  scheduledAt: 'Scheduled date',
  telegramLiveLink: 'Telegram live link',
  instructions: 'Instructions',
  dueAt: 'Due date',
  maxScore: 'Maximum score',
  attachmentFileId: 'Attachment file ID',
  score: 'Score',
  feedback: 'Feedback',
  reviewedAt: 'Review date',
  attendanceStatus: 'Attendance status',
  notes: 'Notes',
  sessionTitle: 'Session title',
  sessionDate: 'Session date',
  message: 'Announcement message'
}

const dateFields = ['startDate', 'endDate', 'scheduledAt', 'dueAt', 'reviewedAt', 'sessionDate']

function AdminManagement({ active }) {
  const config = configs[active]
  const [records, setRecords] = useState([])
  const [cohorts, setCohorts] = useState([])
  const [selected, setSelected] = useState(null)
  const [values, setValues] = useState({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadRecords() {
    if (!config) return
    setLoading(true)
    setError('')
    try {
      const result = await getManagementRecords(config.module)
      setRecords(result.records || [])
      if (active !== 'Cohorts') {
        const cohortResult = await getManagementRecords('cohorts')
        setCohorts(cohortResult.records || [])
      } else {
        setCohorts(result.records || [])
      }
    } catch (err) {
      setError(err.message || 'Unable to load records.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setSelected(null)
    setValues({})
    setMessage('')
    loadRecords()
  }, [active])

  function startNew() {
    setSelected(null)
    setValues({})
    setError('')
    setMessage('')
  }

  function editRecord(record) {
    const next = {}
    config.fields.forEach(field => {
      let value = record[field] ?? ''
      if (dateFields.includes(field) && value) {
        value = new Date(value).toISOString().slice(0, 16)
      }
      next[field] = value
    })
    setSelected(record)
    setValues(next)
    setError('')
    setMessage('')
  }

  function changeValue(field, value) {
    setValues(previous => ({ ...previous, [field]: value }))
  }

  async function handleResourceUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a PDF file.')
      event.target.value = ''
      return
    }

    setUploading(true)
    setError('')
    setMessage('')

    try {
      const uploaded = await storage.createFile({
        bucketId: 'bdh-academy-files',
        fileId: ID.unique(),
        file
      })

      changeValue('resourceFileId', uploaded.$id)
      setMessage('PDF uploaded. Now save the lesson to attach it.')
    } catch (err) {
      setError(err.message || 'PDF upload failed.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  async function saveRecord(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const data = {}
      config.fields.forEach(field => {
        const value = values[field]
        if (value !== '' && value !== undefined) {
          data[field] = dateFields.includes(field) ? new Date(value).toISOString() : value
        }
      })

      if (!selected && config.required) {
        const missing = config.required.filter(field => !data[field])
        if (missing.length) throw new Error('Please complete all required fields.')
      }

      if (selected) {
        await updateManagementRecord(config.module, selected.$id, data)
        setMessage('Record updated successfully.')
      } else {
        await createManagementRecord(config.module, data)
        setMessage('Record created successfully.')
      }

      setSelected(null)
      setValues({})
      await loadRecords()
    } catch (err) {
      setError(err.message || 'Unable to save record.')
    } finally {
      setSaving(false)
    }
  }

  async function removeRecord(record) {
    if (!window.confirm('Are you sure you want to delete this record?')) return
    setError('')
    setMessage('')
    try {
      await deleteManagementRecord(config.module, record.$id)
      setMessage('Record deleted successfully.')
      await loadRecords()
    } catch (err) {
      setError(err.message || 'Unable to delete record.')
    }
  }

  if (!config) return null

  const canCreate = ['Cohorts', 'Lessons', 'Assignments', 'Announcements'].includes(active)
  const canDelete = ['Lessons', 'Assignments', 'Announcements'].includes(active)

  return (
    <div className="admin-content">
      <section className="admin-panel">
        <div className="admin-management-heading">
          <div>
            <span className="admin-section-label">ACADEMY MANAGEMENT</span>
            <h2>{active}</h2>
            <p>Manage {active.toLowerCase()} records in BDH Academy.</p>
          </div>
          {canCreate && (
            <button type="button" onClick={startNew}>+ Add new</button>
          )}
        </div>

        {error && <p className="admin-error">{error}</p>}
        {message && <p className="admin-success">{message}</p>}

        {(canCreate || selected) && (
          <form className="admin-management-form" onSubmit={saveRecord}>
            <h3>{selected ? 'Edit record' : 'Create new record'}</h3>

            <div className="admin-management-fields">
              {config.fields.map(field => (
                <label key={field}>
                  {labels[field] || field}
                  {field === 'cohortId' ? (
                    <select
                      value={values[field] || ''}
                      onChange={e => changeValue(field, e.target.value)}
                      required={config.required?.includes(field)}
                    >
                      <option value="">Select cohort</option>
                      {cohorts.map(cohort => (
                        <option key={cohort.$id} value={cohort.$id}>
                          {cohort.name} ({cohort.code})
                        </option>
                      ))}
                    </select>
                  ) : field === 'resourceFileId' && active === 'Lessons' ? (
                    <>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleResourceUpload}
                        disabled={uploading}
                      />
                      <small>
                        {uploading ? 'Uploading PDF...' :
                          values[field] ? `Attached file ID: ${values[field]}` :
                          'No PDF attached. Choose a PDF to upload.'}
                      </small>
                    </>
                  ) : field === 'isPublished' ? (
                    <input
                      type="checkbox"
                      checked={Boolean(values[field])}
                      onChange={e => changeValue(field, e.target.checked)}
                    />
                  ) : (
                    <input
                      type={dateFields.includes(field) ? 'datetime-local' :
                        ['startDate', 'endDate'].includes(field) ? 'date' :
                        ['lessonOrder', 'maxScore', 'score'].includes(field) ? 'number' :
                        'text'}
                      value={values[field] ?? ''}
                      onChange={e => changeValue(
                        field,
                        ['lessonOrder', 'maxScore', 'score'].includes(field) && e.target.value !== ''
                          ? Number(e.target.value)
                          : e.target.value
                      )}
                      required={config.required?.includes(field)}
                    />
                  )}
                </label>
              ))}
            </div>

            <div className="admin-management-actions">
              <button type="submit" disabled={saving || uploading}>
                {saving ? 'Saving...' : selected ? 'Save changes' : 'Create record'}
              </button>
              {selected && (
                <button type="button" onClick={startNew}>Cancel</button>
              )}
            </div>
          </form>
        )}

        <h3>Records ({records.length})</h3>

        {loading ? (
          <p>Loading records...</p>
        ) : records.length === 0 ? (
          <p>No records available yet.</p>
        ) : (
          <div className="admin-management-list">
            {records.map(record => (
              <article className="admin-management-record" key={record.$id}>
                <div>
                  <strong>
                    {active === 'Submissions'
                      ? record.assignmentTitle || 'Assignment'
                      : record.title || record.fullName || record.name ||
                        record.sessionTitle || record.admissionNumber || record.$id}
                  </strong>
                  <p>
                    {active === 'Submissions'
                      ? `${record.studentName || 'Student'} • ${record.admissionNumber || ''}`
                      : record.code || record.email || record.status ||
                        record.studentStatus || record.attendanceStatus || ''}
                  </p>
                  {active === 'Submissions' && (
                    <small>Status: {record.status || 'submitted'}</small>
                  )}
                  {record.cohortId && (
                    <small>Cohort: {record.cohortId}</small>
                  )}
                </div>
                <div className="admin-management-actions">
                  <button type="button" onClick={() => editRecord(record)}>
                    {active === 'Students' || active === 'Submissions' ||
                      active === 'Attendance' ? 'Manage' : 'Edit'}
                  </button>
                  {canDelete && (
                    <button type="button" onClick={() => removeRecord(record)}>
                      Delete
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminManagement
