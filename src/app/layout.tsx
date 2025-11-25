import './globals.css'

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

import ThemeRegistry from '@/components/ThemeRegistry'
import { GlobalProvider } from '@/contexts/GlobalContext'
import { ProductsProvider } from '@/contexts/ProductsContext'

const inter = Inter({ subsets: ['latin'] })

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
      <body className={inter.className}>
        <ThemeRegistry>
          <GlobalProvider>
            <ProductsProvider>{children}</ProductsProvider>
          </GlobalProvider>
        </ThemeRegistry>
      </body>
    </html>
  )
}
