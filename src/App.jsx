import { useEffect, useState } from 'react'
import { account } from './appwrite'
import { getStudentProfile } from './studentService'
import { checkAdminAccess } from './adminService'
import Auth from './Auth'
import Dashboard from './Dashboard'
import AdminDashboard from './AdminDashboard'
import Admission from './Admission'
import Register from './Register'
import ResetPassword from './ResetPassword'

function App() {
  const path = decodeURIComponent(window.location.pathname)
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/\/+$/, '')
    .toLowerCase()
  if (path === '/admission') return <Admission />
  if (path === '/register') return <Register />
  if (path === '/reset-password') return <ResetPassword />
  const [user, setUser] = useState(null)
  const [student, setStudent] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [checking, setChecking] = useState(true)

  async function loadAccount(currentUser) {
    setUser(currentUser)
    setStudent(null)
    setIsAdmin(false)
    setProfileMessage('')

    try {
      const admin = await checkAdminAccess()

      if (admin) {
        setIsAdmin(true)
        return
      }
    } catch (error) {
      console.error('Admin access check error:', error)
    }

    try {
      const profile = await getStudentProfile(currentUser.$id)

      if (profile) {
        setStudent(profile)
      } else {
        setProfileMessage(
          'No student profile is linked to this account yet. Please contact the academy administrator.'
        )
      }
    } catch (error) {
      console.error('Student profile error:', error)
      setProfileMessage(
        'We could not load your student profile. Please contact the academy administrator.'
      )
    }
  }

  useEffect(() => {
    async function checkSession() {
      try {
        const currentUser = await account.get()
        await loadAccount(currentUser)
      } catch {
        setUser(null)
      } finally {
        setChecking(false)
      }
    }

    checkSession()
  }, [])

  async function handleLogout() {
    try {
      await account.deleteSession('current')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      setStudent(null)
      setIsAdmin(false)
      setProfileMessage('')
    }
  }

  if (checking) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#101a32',
        color: '#d5ad61',
        fontFamily: 'sans-serif'
      }}>
        <h2>BDH ACADEMY</h2>
      </div>
    )
  }

  if (!user) {
    return <Auth onLogin={loadAccount} />
  }

  if (isAdmin) {
    return <AdminDashboard user={user} onLogout={handleLogout} />
  }

  return (
    <Dashboard
      user={user}
      student={student}
      profileMessage={profileMessage}
      onLogout={handleLogout}
    />
  )
}

export default App
