'use client'

import { StyledEngineProvider } from '@mui/material/styles'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter'

import LoadingOverlay from '@/components/shared/LoadingOverlay'
import GlobalProvider from '@/contexts/GlobalContext'
import ProductsProvider from '@/contexts/ProductsContext'

import { ThemeProvider } from '../theme/ThemeProvider'

interface AppProvidersProps {
  children: React.ReactNode
}

const AppProviders = ({ children }: AppProvidersProps) => {
  return (
    <GlobalProvider>
      <ProductsProvider>
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <StyledEngineProvider injectFirst>
            <ThemeProvider>
              {children}
              <LoadingOverlay />
            </ThemeProvider>
          </StyledEngineProvider>
        </AppRouterCacheProvider>
      </ProductsProvider>
    </GlobalProvider>
  )
}

export default AppProviders
