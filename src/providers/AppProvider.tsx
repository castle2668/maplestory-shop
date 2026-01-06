import { AuthProvider } from '@/contexts/AuthContext'
import GlobalProvider from '@/contexts/GlobalContext'
import ProductsProvider from '@/contexts/ProductsContext'

import I18nProvider from './I18nProvider'

interface AppProviderProps {
  children: React.ReactNode
}

const AppProvider = ({ children }: AppProviderProps) => {
  return (
    <I18nProvider>
      <AuthProvider>
        <GlobalProvider>
          <ProductsProvider>{children}</ProductsProvider>
        </GlobalProvider>
      </AuthProvider>
    </I18nProvider>
  )
}

export default AppProvider
