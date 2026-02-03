import { NextRequest, NextResponse } from 'next/server'

import { backendFetch, getToken } from '@/lib/backendClient'

interface CouponResponse {
  code: string
  title: string
  percent: number
  message: string
}

export async function POST(request: NextRequest) {
  try {
    const token = getToken(request)
    if (!token) {
      return NextResponse.json(
        { success: false, message: '請先登入' },
        { status: 401 },
      )
    }

    const body = await request.json()
    const { data } = body

    if (!data || !data.code) {
      return NextResponse.json(
        { success: false, message: '請輸入優惠券代碼' },
        { status: 400 },
      )
    }

    const coupon = await backendFetch<CouponResponse>('/coupons/validate', {
      method: 'POST',
      token,
      body: { code: data.code },
    })

    return NextResponse.json({
      success: true,
      message: '優惠券使用成功',
      coupon: {
        code: coupon.code,
        title: coupon.title,
        percent: coupon.percent,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '使用優惠券失敗'
    console.error('Use coupon error:', message)
    return NextResponse.json({ success: false, message }, { status: 400 })
  }
}
