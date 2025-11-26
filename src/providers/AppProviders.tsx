'use client'

import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter'

import LoadingOverlay from '@/components/shared/LoadingOverlay'
import { AuthProvider } from '@/contexts/AuthContext'
import GlobalProvider from '@/contexts/GlobalContext'
import ProductsProvider from '@/contexts/ProductsContext'

import { ThemeProvider } from '../theme/ThemeProvider'

interface AppProvidersProps {
  children: React.ReactNode
}

const AppProviders = ({ children }: AppProvidersProps) => {
  return (
    <AuthProvider>
      <GlobalProvider>
        <ProductsProvider>
          <AppRouterCacheProvider options={{ enableCssLayer: true }}>
            <ThemeProvider>
              {children}
              <LoadingOverlay />
            </ThemeProvider>
          </AppRouterCacheProvider>
        </ProductsProvider>
      </GlobalProvider>
    </AuthProvider>
  )
}

export default AppProviders
