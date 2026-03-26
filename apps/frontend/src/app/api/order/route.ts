import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

export async function POST(request: NextRequest) {
  try {
    const token = await getToken({ req: request })
    const accessToken = token?.accessToken
    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: '請先登入' },
        { status: 401 },
      )
    }

    const body = await request.json()
    const { data } = body

    if (!data) {
      return NextResponse.json(
        { success: false, message: '缺少訂單資料' },
        { status: 400 },
      )
    }

    // 呼叫後端建立訂單
    const { data: order } = await backendFetch<{ id: string }>('/orders', {
      method: 'POST',
      accessToken,
      body: {
        couponCode: data.coupon?.code,
        message: data.message || '',
        recipientName: data.user?.name || '',
        recipientPhone: data.user?.tel || '',
        recipientAddress: data.user?.address || '',
        recipientEmail: data.user?.email || '',
      },
    })

    return NextResponse.json({
      success: true,
      message: '訂單建立成功',
      orderId: order!.id,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '建立訂單失敗'
    console.error('Create order error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
