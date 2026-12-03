import { useState } from 'react'
import { useWorkspace } from '../context/WorkspaceContext'

export default function AnnouncementsPage() {
  const { announcements, addAnnouncement, deleteAnnouncement } = useWorkspace()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!title.trim()) {
      setError('Announcement title cannot be empty.')
      return
    }

    addAnnouncement({
      title: title.trim(),
      description: description.trim(),
    })

    setTitle('')
    setDescription('')
    setError('')
  }

  return (
    <div className="page-section">
      <div className="section-header">
        <h2>Team Announcements</h2>
      </div>

      <div className="announcement-layout">
        <form onSubmit={handleSubmit} className="panel-card announcement-form">
          <h3>Post announcement</h3>

          <label>
            Title
            <input
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                if (error) setError('')
              }}
              placeholder="e.g., Sprint review scheduled for Friday"
            />
          </label>

          <label>
            Details
            <textarea
              rows="4"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Share timing, context, or team instructions"
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button type="submit" className="primary-btn full-width-btn">
            Publish announcement
          </button>
        </form>

        <div className="announcement-list">
          {announcements.length === 0 ? (
            <div className="panel-card" style={{ padding: '20px' }}>
              <div className="empty-state">
                <strong>No announcements yet</strong>
                <span>Use the form to broadcast team notices or project updates.</span>
              </div>
            </div>
          ) : (
            announcements.map((item) => (
              <div key={item.id} className="panel-card announcement-card">
                <div className="announcement-card-head">
                  <div>
                    <span className="eyebrow">Announcement</span>
                    <h3>{item.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="danger-btn small-btn"
                    onClick={() => deleteAnnouncement(item.id)}
                  >
                    Delete
                  </button>
                </div>
                {item.description ? <p>{item.description}</p> : null}
                <small>
                  Posted by {item.created_by} · {new Date(item.created_at).toLocaleDateString()}
                </small>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
