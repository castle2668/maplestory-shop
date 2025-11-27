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
  title: {
    default: 'MapleStory Shop',
    template: '%s | MapleStory Shop',
  },
  description: '楓之谷電子商務網站，提供各種楓之谷相關商品',
  creator: 'Sean Huang',
  publisher: 'Sean Huang',
  metadataBase: new URL('https://maplestory-shop.vercel.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'zh_TW',
    url: 'https://maplestory-shop.vercel.app',
    siteName: 'MapleStory Shop',
    title: 'MapleStory Shop - 楓之谷電子商務網站',
    description: '楓之谷電子商務網站，提供各種楓之谷相關商品',
    images: [
      {
        url: '/images/Banner/mobs.jpg',
        width: 1200,
        height: 630,
        alt: 'MapleStory Shop',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MapleStory Shop - 楓之谷電子商務網站',
    description: '楓之谷電子商務網站，提供各種楓之谷相關商品',
    images: ['/images/Banner/mobs.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // 如果需要 Google Search Console 驗證，可以在這裡加入
    // google: 'your-google-verification-code',
  },
}

interface RootLayoutProps {
  children: React.ReactNode
}

const RootLayout = (props: RootLayoutProps) => {
  const { children } = props

  return (
    <html lang="zh-TW" className={roboto.variable}>
      <body>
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
