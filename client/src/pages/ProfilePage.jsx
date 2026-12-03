import { useState } from 'react'
import { USER_ROLES } from '../constants/teamConnect'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'

export default function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { syncMembersFromStorage } = useWorkspace()
  const [name, setName] = useState(user?.user_metadata?.full_name || '')
  const [role, setRole] = useState(user?.user_metadata?.role || USER_ROLES[0])
  const [statusMessage, setStatusMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!name.trim()) {
      setError('Name cannot be empty.')
      setStatusMessage('')
      return
    }

    await updateProfile(name.trim(), role)
    syncMembersFromStorage()
    setError('')
    setStatusMessage('Profile updated successfully.')
  }

  const displayName = user?.user_metadata?.full_name || 'Team Member'

  return (
    <div className="page-section">
      <div className="section-header">
        <h2>User Profile</h2>
      </div>

      <div className="panel-card profile-card">
        <div className="profile-info">
          <div className="avatar-circle large-avatar">{displayName.charAt(0).toUpperCase()}</div>
          <div>
            <h3>{displayName}</h3>
            <p>{user?.email}</p>
            <span className="role-badge">{user?.user_metadata?.role || 'Member'}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">
          <label>
            Full name
            <input
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setStatusMessage('')
              }}
            />
          </label>

          <label>
            Role
            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value)
                setStatusMessage('')
              }}
            >
              {USER_ROLES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label>
            User Email
            <input type="email" value={user?.email || ''} disabled />
          </label>

          <div className="profile-form-actions">
            <button type="submit" className="primary-btn">
              Update profile
            </button>
            {error ? <p className="form-error">{error}</p> : null}
            {statusMessage ? <p className="form-success">{statusMessage}</p> : null}
          </div>
        </form>
      </div>
    </div>
  )
}
