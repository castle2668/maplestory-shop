'use client'

import { AuthProvider } from '@/contexts/AuthContext'
import GlobalProvider from '@/contexts/GlobalContext'
import ProductsProvider from '@/contexts/ProductsContext'

interface AppProviderProps {
  children: React.ReactNode
}

const AppProvider = ({ children }: AppProviderProps) => {
  return (
    <AuthProvider>
      <GlobalProvider>
        <ProductsProvider>{children}</ProductsProvider>
      </GlobalProvider>
    </AuthProvider>
  )
}

export default AppProvider
