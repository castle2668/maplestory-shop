import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface Coupon {
  id: string
  code: string
  title: string
  percent: number
  dueDate: string
  isEnabled: boolean
}

export async function GET(request: NextRequest) {
  try {
    const token = await getToken({ req: request })
    const accessToken = token?.accessToken
    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: '請先登入' },
        { status: 401 },
      )
    }

    const coupons = await backendFetch<Coupon[]>('/coupons', { accessToken })

    // 轉換成前端期望的格式
    const formattedCoupons = coupons.map(c => ({
      id: c.id,
      code: c.code,
      title: c.title,
      percent: c.percent,
      due_date: c.dueDate,
      is_enabled: c.isEnabled,
    }))

    return NextResponse.json({
      success: true,
      coupons: formattedCoupons,
      pagination: {
        current_page: 1,
        total_pages: 1,
        total: coupons.length,
      },
    })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : '取得優惠券列表失敗'
    console.error('Get coupons error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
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

    if (!data) {
      return NextResponse.json(
        { success: false, message: '缺少優惠券資料' },
        { status: 400 },
      )
    }

    const coupon = await backendFetch<{ id: string }>('/coupons', {
      method: 'POST',
      accessToken,
      body: {
        code: data.code,
        title: data.title,
        percent: data.percent,
        dueDate: data.due_date,
      },
    })

    return NextResponse.json({
      success: true,
      message: '優惠券建立成功',
      couponId: coupon.id,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '建立優惠券失敗'
    console.error('Add coupon error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
