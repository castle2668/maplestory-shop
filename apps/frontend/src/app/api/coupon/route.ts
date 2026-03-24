import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface CouponResponse {
  code: string
  title: string
  percent: number
  message: string
}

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

    if (!data?.code) {
      return NextResponse.json(
        { success: false, message: '請輸入優惠券代碼' },
        { status: 400 },
      )
    }

    const { data: coupon } = await backendFetch<CouponResponse>(
      '/cart/coupon',
      {
        method: 'POST',
        accessToken,
        body: { code: data.code },
      },
    )

    return NextResponse.json({
      success: true,
      message: '優惠券使用成功',
      coupon: {
        code: coupon!.code,
        title: coupon!.title,
        percent: coupon!.percent,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '使用優惠券失敗'
    console.error('Use coupon error:', message)
    return NextResponse.json({ success: false, message }, { status: 400 })
  }
}
