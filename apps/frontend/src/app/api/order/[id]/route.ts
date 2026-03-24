import type { IOrder } from '@maplestory-shop/shared-types'
import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } },
) {
  try {
    const token = await getToken({ req: request })
    const accessToken = token?.accessToken
    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: '請先登入' },
        { status: 401 },
      )
    }

    const resolvedParams = params instanceof Promise ? await params : params
    const { data: order } = await backendFetch<IOrder>(
      `/orders/${resolvedParams.id}`,
      { accessToken },
    )

    return NextResponse.json({ success: true, order })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得訂單失敗'
    console.error('Get order error:', message)

    if (message.includes('404') || message.includes('不存在')) {
      return NextResponse.json(
        { success: false, message: '訂單不存在' },
        { status: 404 },
      )
    }

    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
