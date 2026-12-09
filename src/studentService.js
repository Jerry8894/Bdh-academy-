import { Query } from 'appwrite'
import { tablesDB } from './appwrite'

export async function getStudentProfile(userId) {
  const response = await tablesDB.listRows({
    databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID,
    tableId: 'Students',
    queries: [
      Query.equal('userId', userId),
      Query.limit(1)
    ]
  })

  return response.rows?.[0] || null
}
