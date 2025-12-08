import { NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/firebase/auth'

export async function POST() {
  try {
    const user = getCurrentUser()

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: '未登入',
        },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
      },
    })
  } catch (error: any) {
    console.error('Check user error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '檢查使用者失敗',
      },
      { status: 500 }
    )
  }
}
