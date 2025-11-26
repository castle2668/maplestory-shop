'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import AdminNavbar from '@/components/admin/Navbar'
import AlertMessage from '@/components/shared/AlertMessage'
import { useAuth } from '@/contexts/AuthContext'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { loading, isAuthenticated } = useAuth()

  useEffect(() => {
    // 如果載入完成且未登入，重定向到登入頁
    if (!loading && !isAuthenticated) {
      router.push('/login')
    }
  }, [loading, isAuthenticated, router])

  // 在驗證完成前顯示載入狀態
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        載入中...
      </div>
    )
  }

  // 如果未通過驗證，不顯示內容（會重定向到登入頁）
  if (!isAuthenticated) {
    return null
  }

  return (
    <>
      <AdminNavbar />
      <AlertMessage />
      <main>{children}</main>
    </>
  )
}
