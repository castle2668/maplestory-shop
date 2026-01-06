'use client'

import { ReactNode, useSyncExternalStore } from 'react'
import { I18nextProvider } from 'react-i18next'

import i18n from '@/i18n'

interface I18nProviderProps {
  children: ReactNode
}

const I18nProvider = ({ children }: I18nProviderProps) => {
  // 使用 useSyncExternalStore 確保服務端和客戶端初始渲染一致
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  // Prevent hydration mismatch by not rendering until mounted
  if (!isMounted) {
    return null
  }

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

export default I18nProvider
