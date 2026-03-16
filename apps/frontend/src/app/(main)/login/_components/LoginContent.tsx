'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
)

export default function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { updateMessage } = useGlobal()
  const { user, loading, loginWithGoogle } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const callbackUrl = searchParams.get('callbackUrl') || '/'

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'ADMIN') {
        router.push('/admin/products')
      } else {
        router.push(callbackUrl)
      }
    }
  }, [user, loading, router, callbackUrl])

  const handleGoogleLogin = async () => {
    setIsSubmitting(true)
    try {
      await loginWithGoogle()
    } catch {
      updateMessage('Google 登入失敗', 'danger')
      setIsSubmitting(false)
    }
  }

  if (loading || user) {
    return null
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center pt-60 md:pt-0"
      style={{
        backgroundImage: 'url(/images/Banner/hana.png)',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center center',
      }}
    >
      <div className="w-full max-w-sm px-4 sm:max-w-md">
        <div className="mx-auto max-w-[330px] rounded-[5px] bg-white/90 p-6 text-center sm:max-w-[450px] sm:p-10">
          <div
            className="mx-auto mb-6 h-[100px] overflow-hidden whitespace-nowrap indent-[101%] sm:h-[130px]"
            style={{
              backgroundImage: 'url(/images/MapleStory.svg)',
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center center',
            }}
          >
            MapleStory
          </div>
          <h2 className="mb-1 text-lg font-medium">歡迎來到楓之谷商城</h2>
          <p className="mb-8 text-sm text-muted-foreground">
            登入後即可使用購物車與結帳功能
          </p>
          <Button
            className="w-full gap-2 py-6 text-base"
            style={{ backgroundColor: '#4285F4' }}
            onClick={handleGoogleLogin}
            disabled={isSubmitting}
          >
            <GoogleIcon />
            {isSubmitting ? '登入中...' : '使用 Google 帳號登入'}
          </Button>
        </div>
      </div>
    </div>
  )
}
