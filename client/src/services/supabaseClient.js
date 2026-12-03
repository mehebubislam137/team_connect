import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const hasRealSupabaseConfig = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project') &&
    !supabaseAnonKey.includes('your-anon-key'),
)

export const supabase = hasRealSupabaseConfig ? createClient(supabaseUrl, supabaseAnonKey) : null

export const STORAGE_KEYS = {
  accounts: 'teamconnect_accounts',
  session: 'teamconnect_session',
  members: 'teamconnect_members',
  issues: 'teamconnect_tasks',
  messages: 'teamconnect_messages',
  files: 'teamconnect_files',
  announcements: 'teamconnect_announcements',
  activities: 'teamconnect_activities',
}

export function purgeLegacyDemoData() {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem('teamconnect-demo-user')
}

export function readStoredList(key) {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    localStorage.removeItem(key)
    return []
  }
}

export function writeStoredList(key, items) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(key, JSON.stringify(items))
}

export function isSupabaseConfigured() {
  return Boolean(supabase)
}
