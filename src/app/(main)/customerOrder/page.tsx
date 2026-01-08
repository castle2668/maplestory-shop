import { Metadata } from 'next'

import CustomerOrderContent from './_components/CustomerOrderContent'

export const metadata: Metadata = {
  title: '購物車',
  description: '查看購物車內容與結帳',
  openGraph: {
    title: '購物車 | MapleStory Shop',
    description: '查看購物車內容與結帳',
    images: [{ url: '/images/Banner/mobs.jpg' }],
  },
}

const CustomerOrderPage = () => {
  return <CustomerOrderContent />
}

export default CustomerOrderPage
