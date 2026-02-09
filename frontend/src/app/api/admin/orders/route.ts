import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface Order {
  id: string
  userId: string
  total: number
  isPaid: boolean
  createdAt: string
  user?: { email: string }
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

    const orders = await backendFetch<Order[]>('/orders/admin', { accessToken })

    // 轉換成前端期望的格式
    const formattedOrders = orders.map(o => ({
      id: o.id,
      user_id: o.userId,
      user_email: o.user?.email,
      total: o.total,
      is_paid: o.isPaid,
      created_at: o.createdAt,
    }))

    return NextResponse.json({
      success: true,
      orders: formattedOrders,
      pagination: {
        current_page: 1,
        total_pages: 1,
        total: orders.length,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得訂單列表失敗'
    console.error('Get orders error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
