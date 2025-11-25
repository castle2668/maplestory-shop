import './globals.css'

import type { Metadata } from 'next'
import { Roboto } from 'next/font/google'

import ThemeRegistry from '@/components/ThemeRegistry'
import { GlobalProvider } from '@/contexts/GlobalContext'
import { ProductsProvider } from '@/contexts/ProductsContext'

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-TW">
      <body className={roboto.className}>
        <ThemeRegistry>
          <GlobalProvider>
            <ProductsProvider>{children}</ProductsProvider>
          </GlobalProvider>
        </ThemeRegistry>
      </body>
    </html>
  )
}
