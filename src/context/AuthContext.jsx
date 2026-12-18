import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, userApi } from '../services/api.js'

const STORAGE_KEY = 'pharmcare:auth'
const AuthContext = createContext(null)

const readSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)
  const [loading, setLoading] = useState(Boolean(readSession()?.token))

  const persist = (next) => {
    setSession(next)
    if (next) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    else sessionStorage.removeItem(STORAGE_KEY)
  }

  useEffect(() => {
    if (!session?.token) {
      setLoading(false)
      return
    }
    let active = true
    userApi.me(session.token)
      .then((user) => active && persist({ ...session, user }))
      .catch(() => active && persist(null))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [session?.token])

  const login = async (credentials) => {
    const result = await authApi.login(credentials)
    persist(result)
    return result
  }

  const logout = () => persist(null)
  const refreshUser = async () => {
    if (!session?.token) return null
    const user = await userApi.me(session.token)
    persist({ ...session, user })
    return user
  }

  const value = useMemo(() => ({
    token: session?.token || null,
    user: session?.user || null,
    loading,
    login,
    logout,
    refreshUser,
  }), [session, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
