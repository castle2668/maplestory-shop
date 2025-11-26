import { NextRequest, NextResponse } from 'next/server'

import { adminSignIn } from '@/lib/firebase/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: '請輸入帳號和密碼' },
        { status: 400 }
      )
    }

    // Firebase Auth 使用 email 作為帳號
    const user = await adminSignIn(username, password)

    // 產生 token（這裡簡化處理，實際可以使用 Firebase Admin SDK 產生自訂 token）
    const token = await user.getIdToken()

    return NextResponse.json({
      success: true,
      message: '登入成功',
      token,
      expired: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 天後過期
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || '登入失敗',
      },
      { status: 401 }
    )
  }
}
