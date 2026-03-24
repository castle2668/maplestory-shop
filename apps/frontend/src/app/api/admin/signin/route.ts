import { NextRequest, NextResponse } from 'next/server'

import { backendFetch } from '@/lib/backendClient'

interface LoginResponse {
  accessToken: string
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: '請輸入帳號和密碼' },
        { status: 400 },
      )
    }

    // 呼叫後端登入 API
    const { data: result } = await backendFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email: username, password },
    })

    return NextResponse.json({
      success: true,
      message: '登入成功',
      token: result!.accessToken,
      expired: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '登入失敗'
    console.error('Login error:', message)
    return NextResponse.json({ success: false, message }, { status: 401 })
  }
}
