import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/app/api/auth/[...nextauth]/route'

/**
 * 保護 API 路由的中間件
 * 驗證 NextAuth Session
 */
export const withNextAuth = async (
  request: NextRequest,
  handler: (
    _request: NextRequest,
    _auth: { id: string; email?: string; name?: string; accessToken?: string }
  ) => Promise<NextResponse>
): Promise<NextResponse> => {
  try {
    // 從 request 取得 session
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json(
        {
          success: false,
          message: '未授權，請先登入',
        },
        { status: 401 }
      )
    }

    // 確保有 accessToken（這是從 API Gateway 取得的 JWT token）
    const accessToken = session.accessToken || null

    if (!accessToken) {
      return NextResponse.json(
        {
          success: false,
          message: '未授權，缺少 access token',
        },
        { status: 401 }
      )
    }

    // 如果 request 中沒有 Authorization header，自動加入
    if (!request.headers.get('Authorization')) {
      request.headers.set('Authorization', `Bearer ${accessToken}`)
    }

    // 呼叫實際的處理函數，傳入驗證後的 auth 資訊
    return handler(request, {
      id: session.user.id || '',
      email: session.user.email || undefined,
      name: session.user.name || undefined,
      accessToken,
    })
  } catch (error: any) {
    console.error('NextAuth session verification failed:', error)
    return NextResponse.json(
      {
        success: false,
        message: '認證失敗',
      },
      { status: 401 }
    )
  }
}
