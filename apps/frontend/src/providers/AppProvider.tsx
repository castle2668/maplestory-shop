'use client'

import { SessionProvider } from 'next-auth/react'

import { AuthProvider } from '@/contexts/AuthContext'
import GlobalProvider from '@/contexts/GlobalContext'
import ProductsProvider from '@/contexts/ProductsContext'

interface AppProviderProps {
  children: React.ReactNode
}

const AppProvider = ({ children }: AppProviderProps) => {
  return (
    <SessionProvider>
      <AuthProvider>
        <GlobalProvider>
          <ProductsProvider>{children}</ProductsProvider>
        </GlobalProvider>
      </AuthProvider>
    </SessionProvider>
  )
}

export default AppProvider
