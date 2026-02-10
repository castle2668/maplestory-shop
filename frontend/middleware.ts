import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

// 需要登入才能存取的路徑
const protectedPaths = ['/customerOrder', '/customerCheckout']

// 管理員專用路徑
const adminPaths = ['/admin']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // NextAuth v4 的 session token cookie 名稱
  const sessionToken =
    request.cookies.get('next-auth.session-token')?.value ||
    request.cookies.get('__Secure-next-auth.session-token')?.value

  // 檢查是否為需要登入的路徑
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path))

  // 檢查是否為管理員路徑
  const isAdminPath = adminPaths.some(path => pathname.startsWith(path))

  // 未登入用戶訪問受保護頁面 → 跳轉登入
  if ((isProtectedPath || isAdminPath) && !sessionToken) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  // 只對這些路徑執行 middleware
  matcher: [
    '/customerOrder/:path*',
    '/customerCheckout/:path*',
    '/admin/:path*',
  ],
}
