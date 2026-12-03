import { useMemo, useState } from 'react'
import { useWorkspace } from '../context/WorkspaceContext'

export default function TeamPage() {
  const { members } = useWorkspace()
  const [search, setSearch] = useState('')

  const filteredMembers = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    if (!keyword) return members

    return members.filter(
      (member) =>
        member.full_name.toLowerCase().includes(keyword) ||
        member.email.toLowerCase().includes(keyword) ||
        (member.role || '').toLowerCase().includes(keyword),
    )
  }, [members, search])

  return (
    <div className="page-section">
      <div className="section-header">
        <h2>Team Members</h2>
        <input
          type="text"
          className="search-box"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search members..."
        />
      </div>

      {filteredMembers.length === 0 ? (
        <div className="panel-card" style={{ padding: '20px' }}>
          <div className="empty-state">
            <strong>No members found</strong>
            <span>
              {members.length === 0
                ? 'Registered TeamConnect users will appear here once accounts are created.'
                : 'Try a different name, role, or email search.'}
            </span>
          </div>
        </div>
      ) : (
        <div className="member-grid">
          {filteredMembers.map((member) => (
            <div key={member.id} className="panel-card member-card">
              <div className="avatar-circle">{(member.full_name || 'M').charAt(0).toUpperCase()}</div>
              <div className="member-details">
                <h3>{member.full_name}</h3>
                <p>{member.role || 'Member'}</p>
                <small>{member.email}</small>
                <span>Joined: {member.join_date}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
