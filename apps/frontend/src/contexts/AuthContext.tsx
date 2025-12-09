'use client'

import { useSession } from 'next-auth/react'
import { createContext, ReactNode, useContext } from 'react'

interface AuthContextType {
  user: {
    id: string
    email: string
    name: string
  } | null
  loading: boolean
  isAuthenticated: boolean
  accessToken: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: session, status } = useSession()

  const value: AuthContextType = {
    user: session?.user
      ? {
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
        }
      : null,
    loading: status === 'loading',
    isAuthenticated: !!session?.user,
    accessToken: session?.accessToken || null,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
