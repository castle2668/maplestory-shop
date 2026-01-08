import { Metadata } from 'next'

import CustomerCheckoutContent from './_components/CustomerCheckoutContent'

export const metadata: Metadata = {
  title: '確認訂單',
  description: '確認訂單資訊與付款',
  openGraph: {
    title: '確認訂單 | MapleStory Shop',
    description: '確認訂單資訊與付款',
    images: [{ url: '/images/Banner/mobs.jpg' }],
  },
}

const CustomerCheckoutPage = () => {
  return <CustomerCheckoutContent />
}

export default CustomerCheckoutPage
