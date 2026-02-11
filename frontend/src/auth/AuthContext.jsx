import React, { createContext, useContext, useMemo, useState } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

const STORAGE_KEY = 'coachBookingUser'

function safeJsonParse(value) {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? safeJsonParse(raw) : null
  })

  const login = async ({ email, password }) => {
    const { data } = await api.post('/users/login', { email, password })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    setUser(data)
    return data
  }

  const register = async ({ name, email, password, role }) => {
    const { data } = await api.post('/users', { name, email, password, role })
    // Auto-login after register (no JWT)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    setUser(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const value = useMemo(() => ({ user, login, register, logout }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
