import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface OrderItem {
  id: string
  quantity: number
  price: number
  product: {
    id: string
    title: string
    imageUrl: string
  }
}

interface Order {
  id: string
  userId: string
  total: number
  finalTotal: number
  isPaid: boolean
  createdAt: string
  recipientName: string
  recipientPhone: string
  recipientAddress: string
  recipientEmail: string
  user?: { id: string; email: string; name: string }
  items: OrderItem[]
  coupon?: {
    code: string
    title: string
    percent: number
  } | null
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
      user: {
        name: o.recipientName,
        email: o.recipientEmail,
        tel: o.recipientPhone,
        address: o.recipientAddress,
      },
      products: o.items.map(item => ({
        id: item.id,
        product: {
          title: item.product.title,
          imageUrl: item.product.imageUrl,
        },
        qty: item.quantity,
        price: item.price,
      })),
      total: o.total,
      finalTotal: o.finalTotal,
      is_paid: o.isPaid,
      coupon: o.coupon ?? null,
      createdAt: o.createdAt,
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
