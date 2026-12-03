import { useMemo, useState } from 'react'
import { ISSUE_PRIORITIES, ISSUE_STATUSES, getStatusMeta } from '../constants/teamConnect'
import { useWorkspace } from '../context/WorkspaceContext'

const emptyForm = {
  id: null,
  title: '',
  location: '',
  description: '',
  assigned_to: '',
  priority: 'Medium',
  status: 'Submitted',
  due_date: '',
}

export default function TasksPage() {
  const { issues, members, createIssue, updateIssue, deleteIssue } = useWorkspace()
  const [filter, setFilter] = useState('All')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState(emptyForm)

  const statusCounts = useMemo(() => {
    const counts = { All: issues.length }
    for (const status of ISSUE_STATUSES) {
      counts[status.key] = 0
    }
    for (const issue of issues) {
      if (Object.prototype.hasOwnProperty.call(counts, issue.status)) {
        counts[issue.status] += 1
      }
    }
    return counts
  }, [issues])

  const filteredIssues = useMemo(() => {
    if (filter === 'All') return issues
    return issues.filter((issue) => issue.status === filter)
  }, [issues, filter])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    if (formError) setFormError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!form.title.trim()) {
      setFormError('Task title cannot be empty.')
      return
    }

    const payload = {
      title: form.title.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      assigned_to: form.assigned_to.trim(),
      priority: form.priority,
      status: form.status,
      due_date: form.due_date,
    }

    if (form.id) {
      updateIssue(form.id, payload)
    } else {
      createIssue(payload)
    }

    setForm(emptyForm)
    setFormError('')
  }

  const handleEdit = (issue) => {
    setForm({
      id: issue.id,
      title: issue.title || '',
      location: issue.location || '',
      description: issue.description || '',
      assigned_to: issue.assigned_to || '',
      priority: issue.priority || 'Medium',
      status: issue.status || 'Submitted',
      due_date: issue.due_date || '',
    })
    setFormError('')
  }

  const handleCancelEdit = () => {
    setForm(emptyForm)
    setFormError('')
  }

  return (
    <div className="page-section">
      <div className="section-header">
        <h2>Task Management</h2>
      </div>

      <div className="filter-row">
        <button
          type="button"
          className={`filter-chip ${filter === 'All' ? 'active' : ''}`}
          onClick={() => setFilter('All')}
        >
          All ({statusCounts.All})
        </button>

        {ISSUE_STATUSES.map((status) => (
          <button
            key={status.key}
            type="button"
            className={`filter-chip ${filter === status.key ? 'active' : ''}`}
            onClick={() => setFilter(status.key)}
          >
            <span className="status-dot" style={{ background: status.color }} />
            {status.label} ({statusCounts[status.key]})
          </button>
        ))}
      </div>

      <div className="task-layout">
        <form onSubmit={handleSubmit} className="panel-card task-form">
          <h3>{form.id ? 'Edit task' : 'Create task'}</h3>

          <label>
            Title
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Fix authentication redirect"
            />
          </label>

          <label>
            Category / Location
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g., Frontend · Auth module"
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="3"
              placeholder="Describe the work item and acceptance criteria"
            />
          </label>

          <label>
            Assigned to
            <input
              type="text"
              name="assigned_to"
              list="teamconnect-member-options"
              value={form.assigned_to}
              onChange={handleChange}
              placeholder="Assignee name (optional)"
            />
            <datalist id="teamconnect-member-options">
              {members.map((member) => (
                <option key={member.id} value={member.full_name} />
              ))}
            </datalist>
          </label>

          <div className="double-field">
            <label>
              Priority
              <select name="priority" value={form.priority} onChange={handleChange}>
                {ISSUE_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select name="status" value={form.status} onChange={handleChange}>
                {ISSUE_STATUSES.map((status) => (
                  <option key={status.key} value={status.key}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Due date
            <input type="date" name="due_date" value={form.due_date} onChange={handleChange} />
          </label>

          {formError ? <p className="form-error">{formError}</p> : null}

          <button type="submit" className="primary-btn full-width-btn">
            {form.id ? 'Update task' : 'Create task'}
          </button>

          {form.id ? (
            <button type="button" className="secondary-btn full-width-btn" onClick={handleCancelEdit}>
              Cancel editing
            </button>
          ) : null}
        </form>

        <div className="panel-card tasks-list">
          {filteredIssues.length === 0 ? (
            <div className="empty-state">
              <strong>No tasks in this view</strong>
              <span>
                {issues.length === 0
                  ? 'No tasks have been created yet. Use the form on the left to add your first task.'
                  : `No tasks currently marked as "${filter}".`}
              </span>
            </div>
          ) : (
            filteredIssues.map((issue) => {
              const statusMeta = getStatusMeta(issue.status)

              return (
                <div
                  key={issue.id}
                  className="task-card"
                  style={{ '--status-color': statusMeta.color }}
                >
                  <div className="task-card-head">
                    <h4>{issue.title}</h4>
                    <div className="badge-group">
                      <span className={`status-pill ${statusMeta.className}`}>{statusMeta.label}</span>
                      <span className={`badge ${issue.priority.toLowerCase()}`}>{issue.priority}</span>
                    </div>
                  </div>

                  {issue.description ? <p>{issue.description}</p> : null}

                  <div className="task-meta">
                    {issue.location ? <span>Category: {issue.location}</span> : null}
                    <span>Assigned: {issue.assigned_to || 'Unassigned'}</span>
                    <span>Created by: {issue.created_by || 'Member'}</span>
                    <span>Due: {issue.due_date || 'No date'}</span>
                  </div>

                  <div className="task-actions">
                    <select
                      aria-label={`Change status for ${issue.title}`}
                      className="status-inline-select"
                      value={issue.status}
                      onChange={(event) =>
                        updateIssue(issue.id, { status: event.target.value, title: issue.title })
                      }
                    >
                      {ISSUE_STATUSES.map((status) => (
                        <option key={status.key} value={status.key}>
                          {status.label}
                        </option>
                      ))}
                    </select>

                    <div className="task-action-buttons">
                      <button type="button" className="secondary-btn small-btn" onClick={() => handleEdit(issue)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger-btn small-btn"
                        onClick={() => deleteIssue(issue.id, issue.title)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
