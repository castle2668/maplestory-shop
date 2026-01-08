import { Metadata } from 'next'

import LoginContent from './_components/LoginContent'

export const metadata: Metadata = {
  title: '登入',
  description: '登入 MapleStory Shop 管理後台',
  openGraph: {
    title: '登入 | MapleStory Shop',
    description: '登入 MapleStory Shop 管理後台',
    images: [{ url: '/images/Banner/hana.png' }],
  },
}

const LoginPage = () => {
  return <LoginContent />
}

export default LoginPage
