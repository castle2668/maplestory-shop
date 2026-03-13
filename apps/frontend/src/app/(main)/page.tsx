import { Metadata } from 'next'

import HomeContent from './_components/HomeContent'

export const metadata: Metadata = {
  title: '首頁',
  description: '楓之谷電子商務網站，提供各種楓之谷相關商品',
  openGraph: {
    title: 'MapleStory Shop - 楓之谷電子商務網站',
    description: '楓之谷電子商務網站，提供各種楓之谷相關商品',
    images: [{ url: '/images/Banner/pocket.png' }],
  },
}

const HomePage = () => {
  return <HomeContent />
}

export default HomePage
