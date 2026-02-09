import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface ProfileResponse {
  id: string
  email: string
  name: string | null
  role: string
}

export async function POST(request: NextRequest) {
  try {
    const token = await getToken({ req: request })
    const accessToken = token?.accessToken

    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: '未登入' },
        { status: 401 },
      )
    }

    const user = await backendFetch<ProfileResponse>('/auth/profile', {
      accessToken,
    })

    return NextResponse.json({
      success: true,
      user: {
        uid: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '檢查使用者失敗'
    console.error('Check user error:', message)
    return NextResponse.json({ success: false, message }, { status: 401 })
  }
}
