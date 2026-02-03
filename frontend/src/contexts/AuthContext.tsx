'use client'

import { signIn, signOut, useSession } from 'next-auth/react'
import {
  createContext,
  ReactNode,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react'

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

// localStorage 同步（只在客戶端執行）
function syncLocalStorage(
  session: { user?: User; accessToken?: string } | null,
  status: string,
) {
  if (typeof window === 'undefined') return

  if (session?.user && session?.accessToken) {
    localStorage.setItem('accessToken', session.accessToken)
    localStorage.setItem('user', JSON.stringify(session.user))
  } else if (status === 'unauthenticated') {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: session, status } = useSession()
  const loading = status === 'loading'

  // 確保客戶端才執行
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

  // 從 session 直接取得 user，不用 useState
  const user = useMemo(() => {
    if (session?.user && session?.accessToken) {
      // 同步到 localStorage（副作用在 useMemo 外處理）
      if (isMounted) {
        syncLocalStorage(session, status)
      }
      return session.user
    }
    if (status === 'unauthenticated' && isMounted) {
      syncLocalStorage(null, status)
    }
    return null
  }, [session, status, isMounted])

  const loginWithGoogle = async () => {
    await signIn('google', { callbackUrl: '/' })
  }

  const logout = async () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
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
