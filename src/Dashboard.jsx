import { useState } from 'react'
import './App.css'
import Lessons from './Lessons'
import StudentUpdates from './StudentUpdates'
import StudentProfile from './StudentProfile'
import StudentAttendance from './StudentAttendance'

const menu = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'My Lessons', icon: '▤' },
  { name: 'Assignments', icon: '✎' },
  { name: 'Attendance', icon: '◷' },
  { name: 'Announcements', icon: '◉' },
  { name: 'My Profile', icon: '◎' },
]

function App({ user, student, profileMessage, onLogout }) {
  const [active, setActive] = useState('Dashboard')

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">BDH</div>
          <div>
            <h2>BDH ACADEMY</h2>
            <span>Blockchain Dominion Hub</span>
          </div>
        </div>

        <div className="menu-label">LEARNING SPACE</div>

        <nav>
          {menu.map((item) => (
            <button
              key={item.name}
              className={active === item.name ? 'nav-item active' : 'nav-item'}
              onClick={() => setActive(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="coach-card">
            <div className="coach-avatar">C</div>
            <div>
              <strong>Coach Support</strong>
              <span>Here to help you learn</span>
            </div>
          </div>
          <p>© 2026 BDH Academy</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="topbar-label">STUDENT PORTAL</span>
            <h3>{active}</h3>
          </div>
          <div className="profile">
            <div className="notification">♧</div>
            <div className="profile-avatar">S</div>
            <div className="profile-info">
              <strong>{student?.fullName || user?.name || 'Student'}</strong>
              <span>{student?.admissionNumber || user?.email || 'BDH Academy'}</span>
            </div>
          </div>
        </header>

        {active === 'My Lessons' ? (
          <Lessons student={student} />
        ) : active === 'Assignments' ? (
          <StudentUpdates type="assignments" />
        ) : active === 'Announcements' ? (
          <StudentUpdates type="announcements" />
        ) : active === 'Attendance' ? (
          <StudentAttendance />
        ) : active === 'My Profile' ? (
          <StudentProfile />
        ) : (
          <>
        <section className="welcome-section">
          <div>
            <span className="welcome-tag">WELCOME TO YOUR LEARNING SPACE</span>
            <h1>Keep building your future.</h1>
            <p>Your journey in blockchain education continues here.</p>
          </div>
          <div className="welcome-mark">BDH</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon purple">▤</span>
            <p>My Lessons</p>
            <h2>--</h2>
            <span>Lessons available</span>
          </div>
          <div className="stat-card">
            <span className="stat-icon orange">✎</span>
            <p>Assignments</p>
            <h2>--</h2>
            <span>Awaiting completion</span>
          </div>
          <div className="stat-card">
            <span className="stat-icon green">◷</span>
            <p>Attendance</p>
            <h2>--</h2>
            <span>Your attendance record</span>
          </div>
          <div className="stat-card">
            <span className="stat-icon blue">◎</span>
            <p>Learning Progress</p>
            <h2>--</h2>
            <span>Overall progress</span>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel learning-panel">
            <div className="panel-heading">
              <div>
                <span className="section-label">YOUR LEARNING</span>
                <h2>Continue learning</h2>
              </div>
              <button className="text-button" onClick={() => setActive('My Lessons')}>
                View lessons →
              </button>
            </div>
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>Your lessons will appear here</h3>
              <p>Once your cohort lessons are published, you can access them here.</p>
            </div>
          </div>

          <div className="panel assignment-panel">
            <div className="panel-heading">
              <div>
                <span className="section-label">STAY ON TRACK</span>
                <h2>Assignments</h2>
              </div>
              <button className="text-button" onClick={() => setActive('Assignments')}>
                View all →
              </button>
            </div>
            <div className="empty-state compact">
              <div className="empty-icon">✎</div>
              <h3>No assignments yet</h3>
              <p>New assignments from your coach will appear here.</p>
            </div>
          </div>
        </section>

        <section className="panel announcement-panel">
          <div className="panel-heading">
            <div>
              <span className="section-label">LATEST UPDATES</span>
              <h2>Announcements</h2>
            </div>
            <button className="text-button" onClick={() => setActive('Announcements')}>
              View all →
            </button>
          </div>
          <div className="announcement-empty">
            <span>◉</span>
            <p>Academy announcements will appear here.</p>
          </div>
        </section>

          </>
        )}
        <footer className="page-footer">
          <span>BDH ACADEMY</span>
          <span>Learn. Build. Dominate.</span>
        </footer>
      </main>
    </div>
  )
}

export default App
