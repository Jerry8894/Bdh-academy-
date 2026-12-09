import { functions } from './appwrite'

const ADMIN_APPLICATIONS_FUNCTION_ID = '6b060c75000f0ff9f078'

async function callAdminFunction(method, data = {}) {
  const execution = await functions.createExecution({
    functionId: ADMIN_APPLICATIONS_FUNCTION_ID,
    body: method === 'POST' ? JSON.stringify(data) : '',
    async: false,
    xpath: '/',
    method
  })

  const result = JSON.parse(execution.responseBody || '{}')

  if (execution.responseStatusCode !== 200 || !result.success) {
    throw new Error(`HTTP ${execution.responseStatusCode}: ${execution.responseBody}`)
  }

  return result
}

export async function getApplications(offset = 0) {
  return callAdminFunction('GET')
}

export async function reviewApplication(applicationId, action, assignedCohort = '', adminNote = '') {
  return callAdminFunction('POST', {
    applicationId,
    action,
    assignedCohort,
    adminNote
  })
}

export async function getPaymentProof(applicationId) {
  return callAdminFunction('POST', {
    applicationId,
    action: 'view-proof'
  })
}

export async function createRegistrationLink(applicationId) {
  return callAdminFunction('POST', {
    applicationId,
    action: 'create-registration-link'
  })
}

export async function getManagementRecords(module, cohortId = '') {
  return callAdminFunction('POST', {
    action: 'management-list',
    module,
    cohortId
  })
}

export async function createManagementRecord(module, data) {
  return callAdminFunction('POST', {
    action: 'management-create',
    module,
    data
  })
}

export async function updateManagementRecord(module, rowId, data) {
  return callAdminFunction('POST', {
    action: 'management-update',
    module,
    rowId,
    data
  })
}

export async function deleteManagementRecord(module, rowId) {
  return callAdminFunction('POST', {
    action: 'management-delete',
    module,
    rowId
  })
}

export async function getStudentLessons() {
  return callAdminFunction('POST', {
    action: 'student-lessons'
  })
}

export async function getStudentLessonFile(lessonId) {
  return callAdminFunction('POST', {
    action: 'student-lesson-file',
    lessonId
  })
}

export async function getStudentAssignments() {
  return callAdminFunction('POST', {
    action: 'student-assignments'
  })
}

export async function getStudentAnnouncements() {
  return callAdminFunction('POST', {
    action: 'student-announcements'
  })
}


export async function getStudentProfile() {
  return callAdminFunction('POST', { action: 'student-profile' })
}

export async function getStudentAttendance() {
  return callAdminFunction('POST', { action: 'student-attendance' })
}

export async function getStudentSubmissions() {
  return callAdminFunction('POST', { action: 'student-submissions' })
}

export async function submitStudentAssignment(data) {
  return callAdminFunction('POST', {
    action: 'student-submit-assignment',
    ...data
  })
}
