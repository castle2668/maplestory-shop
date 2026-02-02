import { NextRequest, NextResponse } from 'next/server'

import { requireAuth } from './verifyToken'

/**
 * 保護 API 路由的中間件
 * 驗證 Firebase ID Token
 */
export const withAuth = async (
  request: NextRequest,
  handler: (
    _request: NextRequest,
    _auth: { uid: string; email?: string }
  ) => Promise<NextResponse>
): Promise<NextResponse> => {
  // 驗證 token
  const authResult = await requireAuth(request)

  if (!authResult.authenticated) {
    return NextResponse.json(
      {
        success: false,
        message: authResult.error || '未授權',
      },
      { status: 401 }
    )
  }

  // 呼叫實際的處理函數，傳入驗證後的 auth 資訊
  return handler(request, {
    uid: authResult.uid,
    email: authResult.email,
  })
}
