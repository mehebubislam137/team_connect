import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCheck, FolderOpen, Plus, Users } from 'lucide-react'
import { ACTIVE_ISSUE_STATUSES, ISSUE_STATUSES } from '../constants/teamConnect'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'

export default function DashboardPage() {
  const { user } = useAuth()
  const { issues, members, files, activities } = useWorkspace()
  const displayName = user?.user_metadata?.full_name || user?.email || 'Team Member'

  const statusCounts = useMemo(() => {
    const counts = Object.fromEntries(ISSUE_STATUSES.map((item) => [item.key, 0]))
    for (const issue of issues) {
      if (Object.prototype.hasOwnProperty.call(counts, issue.status)) {
        counts[issue.status] += 1
      }
    }
    return counts
  }, [issues])

  const activeCount = useMemo(
    () => issues.filter((issue) => ACTIVE_ISSUE_STATUSES.has(issue.status)).length,
    [issues],
  )

  const resolvedCount = statusCounts.Resolved || 0

  const statCards = [
    { label: 'Team Members', value: members.length, icon: Users, tone: 'ink' },
    { label: 'Active Tasks', value: activeCount, icon: ArrowUpRight, tone: 'terracotta' },
    { label: 'Resolved Tasks', value: resolvedCount, icon: CheckCheck, tone: 'resolved' },
    { label: 'Shared Files', value: files.length, icon: FolderOpen, tone: 'submitted' },
  ]

  return (
    <div className="page-section">
      <section className="welcome-panel">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Welcome, {displayName}</h2>
          <p className="welcome-subtitle">
            Track team tasks, assign work, and monitor live status transitions.
          </p>
        </div>

        <Link to="/tasks" className="primary-btn" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={18} />
          Create Task
        </Link>
      </section>

      <div className="stats-grid dashboard-stats">
        {statCards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className={`stat-card ${tone}`}>
            <div className="stat-icon">
              <Icon size={20} />
            </div>
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="panel-card activity-panel">
        <div className="panel-header-row">
          <h3>Task Status Breakdown</h3>
          <span className="eyebrow">{issues.length} total</span>
        </div>

        <div className="status-overview-grid">
          {ISSUE_STATUSES.map((status) => (
            <div
              key={status.key}
              className="status-overview-card"
              style={{ '--status-color': status.color }}
            >
              <span>{status.label}</span>
              <strong>{statusCounts[status.key]}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card activity-panel">
        <div className="panel-header-row">
          <h3>Recent Activity</h3>
        </div>

        {activities.length === 0 ? (
          <div className="empty-state">
            <strong>No activity yet</strong>
            <span>Submit a task, upload a file, or post an announcement to see live updates here.</span>
          </div>
        ) : (
          <ul className="activity-list">
            {activities.map((item) => (
              <li key={item.id}>
                <span>{item.summary}</span>
                <small>{new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
