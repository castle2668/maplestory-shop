'use client'

import { LogOut, Menu, Package, ShoppingCart, Tag } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'
import { cn } from '@/lib/utils'

const AdminNavbar = () => {
  const { t } = useTranslation()
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { updateMessage } = useGlobal()
  const { user, logout } = useAuth()

  const navItems = [
    {
      href: '/admin/products',
      label: t('ADMIN.NAV.PRODUCTS'),
      icon: <Package className="h-4 w-4" />,
    },
    {
      href: '/admin/orders',
      label: t('ADMIN.NAV.ORDERS'),
      icon: <ShoppingCart className="h-4 w-4" />,
    },
    {
      href: '/admin/coupons',
      label: t('ADMIN.NAV.COUPONS'),
      icon: <Tag className="h-4 w-4" />,
    },
  ]

  const handleSignout = () => {
    void logout()
    updateMessage(t('ADMIN.NAV.LOGOUT_SUCCESS'), 'success')
    router.push('/login')
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#f8f9fa] border-b-[3px] border-gray-300 shadow-[0_3px_10px_rgba(0,0,0,0.15)] h-16">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="open drawer"
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Logo */}
          <Link
            href="/"
            className="block w-[130px] h-[50px] bg-[url('/images/MapleStory.svg')] bg-contain bg-no-repeat bg-left-top overflow-hidden whitespace-nowrap indent-[101%] mx-auto md:mx-0"
          >
            MapleStory
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <Button
                key={item.href}
                variant="ghost"
                asChild
                className={cn(
                  'font-bold gap-2 relative after:absolute after:bottom-[-5px] after:left-0 after:w-0 after:h-[3px] after:bg-primary hover:after:w-full after:transition-all',
                  pathname === item.href
                    ? 'text-primary after:w-full'
                    : 'text-foreground',
                )}
              >
                <Link href={item.href}>
                  {item.icon}
                  {item.label}
                </Link>
              </Button>
            ))}
            <Button
              variant="ghost"
              onClick={handleSignout}
              className="font-bold gap-2"
            >
              <LogOut className="h-4 w-4" />
              {t('ADMIN.NAV.LOGOUT')}
            </Button>
          </nav>
        </div>
      </header>

      {/* Mobile drawer */}
      <Sheet
        open={mobileOpen}
        onOpenChange={val => !val && setMobileOpen(false)}
      >
        <SheetContent side="left" className="w-60 p-0 md:hidden">
          <SheetTitle className="sr-only">Admin Menu</SheetTitle>
          <div className="flex flex-col h-full">
            {user && (
              <div className="py-4 px-4 text-center border-b">
                <Avatar className="h-12 w-12 mx-auto mb-2">
                  <AvatarImage src={user.image || undefined} />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {(user.name?.[0] || user.email?.[0])?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <p className="font-semibold text-sm">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            )}
            <nav className="flex-1 py-2">
              {navItems.map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 text-sm font-medium hover:text-primary hover:bg-accent transition-colors',
                    pathname === item.href ? 'text-primary' : 'text-foreground',
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
              <button
                onClick={handleSignout}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:text-primary hover:bg-accent transition-colors"
              >
                <LogOut className="h-5 w-5" />
                {t('ADMIN.NAV.LOGOUT')}
              </button>
            </nav>
          </div>
        </SheetContent>
      </Sheet>

      <div className="h-16" />
    </>
  )
}

export default AdminNavbar
