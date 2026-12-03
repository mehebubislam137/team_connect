import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ClipboardList,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  MessageSquareText,
  UserCircle,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Tasks', to: '/tasks', icon: ClipboardList },
  { label: 'Team', to: '/team', icon: Users },
  { label: 'Chat', to: '/chat', icon: MessageSquareText },
  { label: 'Files', to: '/files', icon: FolderOpen },
  { label: 'Announcements', to: '/announcements', icon: Megaphone },
  { label: 'Profile', to: '/profile', icon: UserCircle },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  const displayName = user?.user_metadata?.full_name || user?.email || 'Team Member'
  const roleLabel = user?.user_metadata?.role || 'Member'

  return (
    <div className="app-layout">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="app-badge">TC</div>
          <div>
            <h2>TeamConnect</h2>
            <p className="sidebar-subtitle">Ink &amp; Terracotta</p>
          </div>
          <button type="button" className="close-mobile" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <nav className="nav-menu">
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user-card">
          <strong>{displayName}</strong>
          <span>{roleLabel}</span>
        </div>

        <button type="button" className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <div className="main-panel">
        <header className="main-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="header-label">TeamConnect Workspace</p>
              <h1>{displayName}</h1>
            </div>
          </div>

          <span className="header-role-pill">{roleLabel}</span>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
