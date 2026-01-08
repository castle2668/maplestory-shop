import { Metadata } from 'next'

import CategoryContent from './_components/CategoryContent'

export const metadata: Metadata = {
  title: '所有商品',
  description: '楓之谷商城 - 提供各種楓之谷裝備、武器、防具',
  openGraph: {
    title: '所有商品 | MapleStory Shop',
    description: '楓之谷商城 - 提供各種楓之谷裝備、武器、防具',
    images: [{ url: '/images/Banner/mobs.jpg' }],
  },
}

const CategoryPage = () => {
  return <CategoryContent />
}

export default CategoryPage
