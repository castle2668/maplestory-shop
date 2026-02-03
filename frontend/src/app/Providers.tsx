'use client'

import '@/i18n'

import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter'
import { SessionProvider } from 'next-auth/react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import LoadingOverlay from '@/components/shared/LoadingOverlay'
import { AuthProvider } from '@/contexts/AuthContext'
import GlobalProvider from '@/contexts/GlobalContext'
import ProductsProvider from '@/contexts/ProductsContext'
import { theme } from '@/theme'

const Providers = ({ children }: { children: React.ReactNode }) => {
  const { i18n } = useTranslation()

  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])

  return (
    <SessionProvider>
      <AuthProvider>
        <GlobalProvider>
          <ProductsProvider>
            <AppRouterCacheProvider>
              <ThemeProvider defaultMode="light" theme={theme}>
                <CssBaseline />
                {children}
                <LoadingOverlay />
              </ThemeProvider>
            </AppRouterCacheProvider>
          </ProductsProvider>
        </GlobalProvider>
      </AuthProvider>
    </SessionProvider>
  )
}

export default Providers
