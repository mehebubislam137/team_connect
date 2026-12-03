import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { STORAGE_KEYS, readStoredList, writeStoredList } from '../services/supabaseClient'
import { useAuth } from './AuthContext'

const WorkspaceContext = createContext(null)

function getInitialData() {
  return {
    issues: readStoredList(STORAGE_KEYS.issues),
    messages: readStoredList(STORAGE_KEYS.messages),
    files: readStoredList(STORAGE_KEYS.files),
    announcements: readStoredList(STORAGE_KEYS.announcements),
    members: readStoredList(STORAGE_KEYS.members),
    activities: readStoredList(STORAGE_KEYS.activities),
  }
}

export function WorkspaceProvider({ children }) {
  const { user } = useAuth()
  const [issues, setIssues] = useState(() => getInitialData().issues)
  const [messages, setMessages] = useState(() => getInitialData().messages)
  const [files, setFiles] = useState(() => getInitialData().files)
  const [announcements, setAnnouncements] = useState(() => getInitialData().announcements)
  const [members, setMembers] = useState(() => getInitialData().members)
  const [activities, setActivities] = useState(() => getInitialData().activities)

  useEffect(() => {
    writeStoredList(STORAGE_KEYS.issues, issues)
  }, [issues])

  useEffect(() => {
    writeStoredList(STORAGE_KEYS.messages, messages)
  }, [messages])

  useEffect(() => {
    // Blob URLs only live for the active browser tab session, so strip ephemeral blob URLs on persist
    const serializableFiles = files.map((file) => ({
      ...file,
      file_url: file.file_url?.startsWith('blob:') ? '' : file.file_url || '',
    }))
    writeStoredList(STORAGE_KEYS.files, serializableFiles)
  }, [files])

  useEffect(() => {
    writeStoredList(STORAGE_KEYS.announcements, announcements)
  }, [announcements])

  useEffect(() => {
    writeStoredList(STORAGE_KEYS.members, members)
  }, [members])

  useEffect(() => {
    writeStoredList(STORAGE_KEYS.activities, activities)
  }, [activities])

  const syncMembersFromStorage = useCallback(() => {
    setMembers(readStoredList(STORAGE_KEYS.members))
  }, [])

  useEffect(() => {
    const handleMembersUpdated = () => {
      setMembers(readStoredList(STORAGE_KEYS.members))
    }

    window.addEventListener('teamconnect-members-updated', handleMembersUpdated)
    return () => window.removeEventListener('teamconnect-members-updated', handleMembersUpdated)
  }, [])

  const recordActivity = useCallback((summary) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      summary,
      created_at: new Date().toISOString(),
    }
    setActivities((current) => [entry, ...current].slice(0, 12))
  }, [])

  const actorName = user?.user_metadata?.full_name || user?.email || 'Member'

  const createIssue = useCallback(
    (payload) => {
      const issue = {
        ...payload,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        created_by: actorName,
        created_at: new Date().toISOString(),
      }
      setIssues((current) => [issue, ...current])
      recordActivity(`${actorName} submitted "${issue.title}" (${issue.status})`)
      return issue
    },
    [actorName, recordActivity],
  )

  const updateIssue = useCallback(
    (issueId, updates) => {
      setIssues((current) =>
        current.map((item) => (item.id === issueId ? { ...item, ...updates, updated_at: new Date().toISOString() } : item)),
      )
      if (updates.status && updates.title) {
        recordActivity(`${actorName} updated "${updates.title}" to ${updates.status}`)
      } else if (updates.status) {
        recordActivity(`${actorName} changed issue status to ${updates.status}`)
      }
    },
    [actorName, recordActivity],
  )

  const deleteIssue = useCallback(
    (issueId, title) => {
      setIssues((current) => current.filter((item) => item.id !== issueId))
      if (title) {
        recordActivity(`${actorName} removed "${title}"`)
      }
    },
    [actorName, recordActivity],
  )

  const addMessage = useCallback(
    (content) => {
      const msg = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        user_id: user?.id || null,
        user_name: actorName,
        message: content,
        created_at: new Date().toISOString(),
      }
      setMessages((current) => [...current, msg])
      recordActivity(`${actorName} sent a message in Team Chat`)
      return msg
    },
    [actorName, recordActivity, user?.id],
  )

  const addFile = useCallback(
    (fileRecord) => {
      const newFile = {
        ...fileRecord,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        uploader: actorName,
        created_at: new Date().toISOString().slice(0, 10),
      }
      setFiles((current) => [newFile, ...current])
      recordActivity(`${actorName} uploaded ${newFile.file_name}`)
      return newFile
    },
    [actorName, recordActivity],
  )

  const deleteFile = useCallback((fileId) => {
    setFiles((current) => current.filter((file) => file.id !== fileId))
  }, [])

  const addAnnouncement = useCallback(
    ({ title, description }) => {
      const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        description,
        created_by: actorName,
        created_at: new Date().toISOString(),
      }
      setAnnouncements((current) => [item, ...current])
      recordActivity(`${actorName} posted announcement "${title}"`)
      return item
    },
    [actorName, recordActivity],
  )

  const deleteAnnouncement = useCallback((announcementId) => {
    setAnnouncements((current) => current.filter((item) => item.id !== announcementId))
  }, [])

  return (
    <WorkspaceContext.Provider
      value={{
        issues,
        messages,
        files,
        announcements,
        members,
        activities,
        createIssue,
        updateIssue,
        deleteIssue,
        addMessage,
        addFile,
        deleteFile,
        addAnnouncement,
        deleteAnnouncement,
        syncMembersFromStorage,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider')
  }
  return context
}
