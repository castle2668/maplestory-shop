import type { IOrder } from '@maplestory-shop/shared-types'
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

    const { data: orders } = await backendFetch<IOrder[]>('/orders/admin', {
      accessToken,
    })

    return NextResponse.json({
      success: true,
      orders,
      pagination: {
        page: 1,
        totalPages: 1,
        total: orders!.length,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得訂單列表失敗'
    console.error('Get orders error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
