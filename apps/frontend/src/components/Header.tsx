'use client'

import {
  Home,
  LogIn,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  User,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'

import LanguageSwitcher from './LanguageSwitcher'
import MobileDrawer from './MobileDrawer'

const Header = () => {
  const { t } = useTranslation()
  const pathname = usePathname()
  const { user, isAuthenticated, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    { href: '/', label: t('NAV.HOME'), icon: <Home className="h-4 w-4" /> },
    {
      href: '/category',
      label: t('NAV.PRODUCTS'),
      icon: <Package className="h-4 w-4" />,
    },
    {
      href: '/customerOrder',
      label: t('NAV.CART'),
      icon: <ShoppingCart className="h-4 w-4" />,
    },
  ]

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b-[3px] border-gray-300 shadow-[0_3px_10px_rgba(0,0,0,0.15)] min-h-16">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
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
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map(item => (
              <Button
                key={item.href}
                variant="ghost"
                asChild
                className={cn(
                  'font-bold gap-2 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[3px] after:bg-primary hover:after:w-full after:transition-all',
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

            <LanguageSwitcher />

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.image || undefined} />
                      <AvatarFallback
                        className={
                          user?.role === 'ADMIN'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-gray-500 text-white'
                        }
                      >
                        {(user?.name?.[0] || user?.email?.[0])?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-[220px]">
                  <DropdownMenuItem disabled className="opacity-100">
                    {user?.email}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {user?.role === 'ADMIN' && (
                    <DropdownMenuItem asChild>
                      <Link
                        href="/admin/products"
                        className="flex items-center gap-2"
                      >
                        <User className="h-4 w-4" />
                        {t('NAV.ADMIN_PANEL')}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={logout}
                    className="flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    {t('NAV.LOGOUT')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                asChild
                className={cn(
                  'font-bold gap-2',
                  pathname === '/login' ? 'text-primary' : 'text-foreground',
                )}
              >
                <Link href="/login">
                  <LogIn className="h-4 w-4" />
                  {t('NAV.LOGIN')}
                </Link>
              </Button>
            )}
          </nav>
        </div>
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="h-16" />
    </>
  )
}

export default Header
