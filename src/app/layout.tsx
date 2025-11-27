import './globals.css'

import type { Metadata } from 'next'
import { Roboto } from 'next/font/google'

import LoadingOverlay from '@/components/shared/LoadingOverlay'
import AppProvider from '@/providers/AppProvider'
import MuiProvider from '@/providers/MuiProvider'

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto',
  preload: true,
  fallback: ['system-ui', 'arial'],
})

export const metadata: Metadata = {
  title: 'MapleStory Shop',
  description: '楓之谷商店',
}

interface RootLayoutProps {
  children: React.ReactNode
}

const RootLayout = (props: RootLayoutProps) => {
  const { children } = props

  return (
    <html lang="zh-TW">
      <body className={roboto.className}>
        <AppProvider>
          <MuiProvider>
            {children}
            <LoadingOverlay />
          </MuiProvider>
        </AppProvider>
      </body>
    </html>
  )
}

export default RootLayout
