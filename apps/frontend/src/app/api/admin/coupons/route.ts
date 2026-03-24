import type { ICoupon } from '@maplestory-shop/shared-types'
import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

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

    const { data: coupons } = await backendFetch<ICoupon[]>('/coupons', {
      accessToken,
    })

    return NextResponse.json({
      success: true,
      coupons,
      pagination: {
        page: 1,
        totalPages: 1,
        total: coupons!.length,
      },
    })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : '取得優惠券列表失敗'
    console.error('Get coupons error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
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

    const { data: coupon } = await backendFetch<{ id: string }>('/coupons', {
      method: 'POST',
      accessToken,
      body: {
        code: data.code,
        title: data.title,
        percent: data.percent,
        dueDate: data.dueDate,
      },
    })

    return NextResponse.json({
      success: true,
      message: '優惠券建立成功',
      couponId: coupon!.id,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '建立優惠券失敗'
    console.error('Add coupon error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
