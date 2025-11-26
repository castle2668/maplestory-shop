import { NextResponse } from 'next/server'

import { adminSignOut } from '@/lib/firebase/auth'

export async function POST() {
  try {
    await adminSignOut()

    return NextResponse.json({
      success: true,
      message: '登出成功',
    })
  } catch (error: any) {
    console.error('Logout error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '登出失敗',
      },
      { status: 500 }
    )
  }
}
