export const ISSUE_STATUSES = [
  { key: 'Submitted', label: 'Submitted', color: '#6B7A8F', className: 'submitted' },
  { key: 'Assigned', label: 'Assigned', color: '#B7791F', className: 'assigned' },
  { key: 'In Progress', label: 'In Progress', color: '#3E6E8E', className: 'in-progress' },
  { key: 'Resolved', label: 'Resolved', color: '#4C7A5A', className: 'resolved' },
  { key: 'Rejected', label: 'Rejected', color: '#A64B4B', className: 'rejected' },
  { key: 'Reopened', label: 'Reopened', color: '#8A5A83', className: 'reopened' },
]

export const STATUS_MAP = Object.fromEntries(ISSUE_STATUSES.map((status) => [status.key, status]))

export const ACTIVE_ISSUE_STATUSES = new Set(['Submitted', 'Assigned', 'In Progress', 'Reopened'])

export const ISSUE_PRIORITIES = ['Low', 'Medium', 'High']

export const USER_ROLES = ['Member', 'Developer', 'Designer', 'Project Manager', 'QA Engineer', 'Admin']

export function getStatusMeta(status) {
  return STATUS_MAP[status] || STATUS_MAP.Submitted
}
