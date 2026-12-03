import { useState } from 'react'
import { useWorkspace } from '../context/WorkspaceContext'

export default function ChatPage() {
  const { messages, addMessage } = useWorkspace()
  const [newMessage, setNewMessage] = useState('')

  const handleSendMessage = (event) => {
    event?.preventDefault()
    const content = newMessage.trim()

    if (!content) return

    addMessage(content)
    setNewMessage('')
  }

  return (
    <div className="page-section">
      <div className="section-header">
        <h2>TeamConnect Chat</h2>
      </div>

      <div className="chat-card panel-card">
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="empty-state">
              <strong>No messages yet</strong>
              <span>Coordinate issue assignments or repairs by sending the first message below.</span>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="chat-message">
                <div className="chat-user">{message.user_name}</div>
                <div className="chat-bubble">{message.message}</div>
                <small>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
              </div>
            ))
          )}
        </div>

        <form className="chat-input-row" onSubmit={handleSendMessage}>
          <input
            type="text"
            value={newMessage}
            onChange={(event) => setNewMessage(event.target.value)}
            placeholder="Type your message..."
          />
          <button type="submit" className="primary-btn">
            Send
          </button>
        </form>
      </div>
    </div>
  )
}
