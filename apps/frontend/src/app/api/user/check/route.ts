import type { IUser } from '@maplestory-shop/shared-types'
import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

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

    const { data: user } = await backendFetch<IUser>('/auth/profile', {
      accessToken,
    })

    return NextResponse.json({ success: true, user })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '檢查使用者失敗'
    console.error('Check user error:', message)
    return NextResponse.json({ success: false, message }, { status: 401 })
  }
}
