'use client'

import { usePathname } from 'next/navigation'

import Cart from '@/components/Cart'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import AlertMessage from '@/components/shared/AlertMessage'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const showCart = ['/', '/category', pathname?.startsWith('/detail')].some(
    path =>
      pathname === path ||
      (typeof path === 'string' && pathname?.startsWith(path)),
  )
  const showFooter = pathname !== '/login'

  return (
    <>
      <Header />
      <AlertMessage />
      <main>{children}</main>
      {showCart && <Cart />}
      {showFooter && <Footer />}
    </>
  )
}
