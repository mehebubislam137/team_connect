import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  STORAGE_KEYS,
  purgeLegacyDemoData,
  readStoredList,
  supabase,
  writeStoredList,
} from '../services/supabaseClient'

const AuthContext = createContext(null)

function readLocalSession() {
  purgeLegacyDemoData()
  if (typeof localStorage === 'undefined') return null
  const raw = localStorage.getItem(STORAGE_KEYS.session)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem(STORAGE_KEYS.session)
    return null
  }
}

function upsertMemberDirectory(memberRecord) {
  const members = readStoredList(STORAGE_KEYS.members)
  const index = members.findIndex(
    (item) => item.id === memberRecord.id || item.email.toLowerCase() === memberRecord.email.toLowerCase(),
  )
  if (index >= 0) {
    members[index] = { ...members[index], ...memberRecord }
  } else {
    members.unshift(memberRecord)
  }
  writeStoredList(STORAGE_KEYS.members, members)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('teamconnect-members-updated'))
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (supabase ? null : readLocalSession()))
  const [loading, setLoading] = useState(() => Boolean(supabase))

  useEffect(() => {
    if (supabase) return

    if (user) {
      localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEYS.session)
    }
  }, [user])

  useEffect(() => {
    if (!supabase) return

    const getSession = async () => {
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user ?? null)
      setLoading(false)
    }

    getSession()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => authListener.subscription.unsubscribe()
  }, [])

  const signIn = useCallback(async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()

    if (!supabase) {
      const accounts = readStoredList(STORAGE_KEYS.accounts)
      const matched = accounts.find(
        (account) => account.email.toLowerCase() === normalizedEmail && account.password === password,
      )

      if (!matched) {
        return {
          error: {
            message: 'Invalid email or password. Please check your credentials or register first.',
          },
        }
      }

      const sessionUser = {
        id: matched.id,
        email: matched.email,
        user_metadata: {
          full_name: matched.full_name,
          role: matched.role || 'Member',
        },
      }

      upsertMemberDirectory({
        id: matched.id,
        full_name: matched.full_name,
        email: matched.email,
        role: matched.role || 'Member',
        join_date: matched.created_at?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      })

      setUser(sessionUser)
      return { error: null }
    }

    const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password })
    return { error }
  }, [])

  const signUp = useCallback(async ({ email, password, full_name, role = 'Member' }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const cleanName = full_name.trim()

    if (!supabase) {
      const accounts = readStoredList(STORAGE_KEYS.accounts)
      const exists = accounts.some((account) => account.email.toLowerCase() === normalizedEmail)

      if (exists) {
        return {
          error: {
            message: 'An account with this email already exists. Please log in instead.',
          },
        }
      }

      const createdAt = new Date().toISOString()
      const newAccount = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        email: normalizedEmail,
        password,
        full_name: cleanName,
        role,
        created_at: createdAt,
      }

      writeStoredList(STORAGE_KEYS.accounts, [newAccount, ...accounts])
      upsertMemberDirectory({
        id: newAccount.id,
        full_name: cleanName,
        email: normalizedEmail,
        role,
        join_date: createdAt.slice(0, 10),
      })

      const sessionUser = {
        id: newAccount.id,
        email: newAccount.email,
        user_metadata: {
          full_name: cleanName,
          role,
        },
      }

      setUser(sessionUser)
      return { error: null }
    }

    const { error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          role,
        },
      },
    })

    return { error }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) {
      localStorage.removeItem(STORAGE_KEYS.session)
      setUser(null)
      return { error: null }
    }

    const { error } = await supabase.auth.signOut()
    setUser(null)
    return { error }
  }, [])

  const updateProfile = useCallback(async (newName, newRole) => {
    const cleanName = newName.trim()

    if (supabase && user) {
      await supabase.auth.updateUser({
        data: {
          full_name: cleanName,
          ...(newRole ? { role: newRole } : {}),
        },
      })
    }

    setUser((currentUser) => {
      if (!currentUser) return currentUser

      const updatedRole = newRole || currentUser.user_metadata?.role || 'Member'
      const updatedUser = {
        ...currentUser,
        user_metadata: {
          ...currentUser.user_metadata,
          full_name: cleanName,
          role: updatedRole,
        },
      }

      if (!supabase) {
        const accounts = readStoredList(STORAGE_KEYS.accounts).map((account) =>
          account.id === currentUser.id || account.email === currentUser.email
            ? { ...account, full_name: cleanName, role: updatedRole }
            : account,
        )
        writeStoredList(STORAGE_KEYS.accounts, accounts)
        upsertMemberDirectory({
          id: currentUser.id,
          full_name: cleanName,
          email: currentUser.email,
          role: updatedRole,
          join_date: new Date().toISOString().slice(0, 10),
        })
      }

      return updatedUser
    })
  }, [user])

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile,
      isAuthenticated: Boolean(user),
    }),
    [user, loading, signIn, signUp, signOut, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
