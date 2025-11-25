'use client'

import AdminNavbar from '@/components/admin/Navbar'
import AlertMessage from '@/components/shared/AlertMessage'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <AdminNavbar />
      <AlertMessage />
      <main>{children}</main>
    </>
  )
}
