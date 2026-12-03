import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config()

const app = express()
const port = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
const hasRealSupabaseConfig = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project') &&
    !supabaseAnonKey.includes('your-anon-key'),
)
const supabase = hasRealSupabaseConfig ? createClient(supabaseUrl, supabaseAnonKey) : null

const emptyDashboard = {
  members: 0,
  activeIssues: 0,
  resolvedIssues: 0,
  sharedFiles: 0,
  recentActivity: [],
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'TeamConnect backend is running',
    supabaseConfigured: Boolean(supabase),
  })
})

app.get('/api/dashboard', async (req, res) => {
  if (!supabase) {
    return res.json(emptyDashboard)
  }

  const [{ count: membersCount }, { data: issues }, { count: filesCount }] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('tasks').select('status'),
    supabase.from('files').select('*', { count: 'exact', head: true }),
  ])

  const activeStatuses = new Set(['Submitted', 'Assigned', 'In Progress', 'Reopened'])
  const activeIssues = (issues || []).filter((item) => activeStatuses.has(item.status)).length
  const resolvedIssues = (issues || []).filter((item) => item.status === 'Resolved').length

  res.json({
    members: membersCount || 0,
    activeIssues,
    resolvedIssues,
    sharedFiles: filesCount || 0,
    recentActivity: [],
  })
})

app.get('/api/tasks', async (req, res) => {
  if (!supabase) {
    return res.json([])
  }

  const { data, error } = await supabase.from('tasks').select('*')

  if (error) return res.status(500).json({ message: 'Unable to fetch tasks' })
  res.json(data)
})

app.get('/api/messages', async (req, res) => {
  if (!supabase) {
    return res.json([])
  }

  const { data, error } = await supabase.from('messages').select('*')

  if (error) return res.status(500).json({ message: 'Unable to fetch messages' })
  res.json(data)
})

app.listen(port, () => {
  console.log(`TeamConnect server is running on http://localhost:${port}`)
})
