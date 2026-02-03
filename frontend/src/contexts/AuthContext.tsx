'use client'

import { createContext, ReactNode, useContext, useMemo, useState } from 'react'

interface User {
  id: string
  email: string
  role: 'USER' | 'ADMIN'
}

interface AuthContextType {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// 從 localStorage 讀取初始狀態
function getInitialUser(): User | null {
  if (typeof window === 'undefined') return null
  const token = localStorage.getItem('accessToken')
  const savedUser = localStorage.getItem('user')
  if (token && savedUser) {
    try {
      return JSON.parse(savedUser)
    } catch {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
    }
  }
  return null
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(getInitialUser)
  const [loading] = useState(false)

  const login = async (email: string, password: string) => {
    const response = await fetch('/api/admin/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: email, password }),
    })

    const data = await response.json()

    if (!data.success) {
      throw new Error(data.message || '登入失敗')
    }

    // 儲存 token 和用戶資料
    localStorage.setItem('accessToken', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
    setUser(null)
  }

  const value: AuthContextType = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      login,
      logout,
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
