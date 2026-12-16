'use client'

import { signIn, signOut, useSession } from 'next-auth/react'
import { createContext, ReactNode, useContext, useEffect, useMemo } from 'react'

interface User {
  id: string
  email: string
  name?: string | null
  image?: string | null
  role: 'USER' | 'ADMIN'
}

interface AuthContextType {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: session, status } = useSession()
  const loading = status === 'loading'

  // 從 session 直接取得 user（不使用 localStorage）
  const user = useMemo(() => {
    if (session?.user) {
      return session.user
    }
    return null
  }, [session])

  // Refresh Token 失效時自動登出
  useEffect(() => {
    if (session?.error === 'RefreshAccessTokenError') {
      void signOut({ callbackUrl: '/' })
    }
  }, [session?.error])

  const loginWithGoogle = async () => {
    await signIn('google', { callbackUrl: '/' })
  }

  const logout = async () => {
    await signOut({ callbackUrl: '/' })
  }

  const value: AuthContextType = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      loginWithGoogle,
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
