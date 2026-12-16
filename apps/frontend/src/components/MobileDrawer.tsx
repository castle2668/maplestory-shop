'use client'

import {
  ChevronDown,
  Globe,
  Home,
  LogIn,
  LogOut,
  Package,
  ShoppingCart,
  User,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useAuth } from '@/contexts/AuthContext'
import {
  LANGUAGE_NAMES,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '@/i18n'
import { cn } from '@/lib/utils'

interface MobileDrawerProps {
  open: boolean
  onClose: () => void
}

const MobileDrawer = ({ open, onClose }: MobileDrawerProps) => {
  const { t, i18n } = useTranslation()
  const pathname = usePathname()
  const { user, isAuthenticated, logout } = useAuth()
  const [langOpen, setLangOpen] = useState(false)

  const currentLanguage = (i18n.language || 'zh-TW') as SupportedLanguage

  const navItems = [
    { href: '/', label: t('NAV.HOME'), icon: <Home className="h-5 w-5" /> },
    {
      href: '/category',
      label: t('NAV.PRODUCTS'),
      icon: <Package className="h-5 w-5" />,
    },
    {
      href: '/customerOrder',
      label: t('NAV.CART'),
      icon: <ShoppingCart className="h-5 w-5" />,
    },
  ]

  const handleLogout = () => {
    onClose()
    void logout()
  }

  const handleLanguageChange = (lang: SupportedLanguage) => {
    void i18n.changeLanguage(lang)
    setLangOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={val => !val && onClose()}>
      <SheetContent side="left" className="w-60 p-0 md:hidden">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex flex-col h-full">
          {isAuthenticated && user && (
            <div className="py-4 px-4 text-center border-b">
              <Avatar className="h-12 w-12 mx-auto mb-2">
                <AvatarImage src={user.image || undefined} />
                <AvatarFallback
                  className={
                    user.role === 'ADMIN'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-gray-500 text-white'
                  }
                >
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
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 text-sm font-medium hover:text-primary hover:bg-accent transition-colors',
                  pathname === item.href ? 'text-primary' : 'text-foreground',
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}

            <div className="my-1 border-t" />

            {isAuthenticated ? (
              <>
                {user?.role === 'ADMIN' && (
                  <Link
                    href="/admin/products"
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:text-primary hover:bg-accent transition-colors"
                  >
                    <User className="h-5 w-5" />
                    {t('NAV.ADMIN_PANEL')}
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium hover:text-primary hover:bg-accent transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                  {t('NAV.LOGOUT')}
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:text-primary hover:bg-accent transition-colors"
              >
                <LogIn className="h-5 w-5" />
                {t('NAV.LOGIN')}
              </Link>
            )}

            <div className="my-1 border-t" />

            <button
              onClick={() => setLangOpen(!langOpen)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-accent transition-colors"
            >
              <Globe className="h-5 w-5" />
              <span className="flex-1 text-left">
                {LANGUAGE_NAMES[currentLanguage]}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  langOpen && 'rotate-180',
                )}
              />
            </button>
            {langOpen &&
              SUPPORTED_LANGUAGES.map(lang => (
                <button
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className={cn(
                    'w-full flex items-center px-10 py-2 text-sm hover:bg-accent transition-colors',
                    currentLanguage === lang && 'text-primary font-semibold',
                  )}
                >
                  {LANGUAGE_NAMES[lang]}
                </button>
              ))}
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default MobileDrawer
