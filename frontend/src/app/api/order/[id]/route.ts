import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface OrderItem {
  id: string
  productId: string
  quantity: number
  price: number
  product: {
    id: string
    title: string
    imageUrl: string
  }
}

interface OrderResponse {
  id: string
  total: number
  finalTotal: number
  isPaid: boolean
  paidAt: string | null
  message: string | null
  recipientName: string
  recipientPhone: string
  recipientAddress: string
  recipientEmail: string
  items: OrderItem[]
  coupon: { code: string; percent: number } | null
  createdAt: string
}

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
    const order = await backendFetch<OrderResponse>(
      `/orders/${resolvedParams.id}`,
      { accessToken },
    )

    // 轉換成前端期望的格式
    const formattedOrder = {
      id: order.id,
      total: order.total,
      final_total: order.finalTotal,
      is_paid: order.isPaid,
      paid_date: order.paidAt,
      message: order.message,
      user: {
        name: order.recipientName,
        tel: order.recipientPhone,
        address: order.recipientAddress,
        email: order.recipientEmail,
      },
      products: order.items.map(item => ({
        product_id: item.productId,
        qty: item.quantity,
        final_total: item.price * item.quantity,
        product: {
          id: item.product?.id,
          title: item.product?.title,
          imageUrl: item.product?.imageUrl,
          price: item.price,
        },
      })),
      coupon: order.coupon,
      create_at: order.createdAt,
    }

    return NextResponse.json({
      success: true,
      order: formattedOrder,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得訂單失敗'
    console.error('Get order error:', message)

    if (message.includes('404') || message.includes('不存在')) {
      return NextResponse.json(
        { success: false, message: '訂單不存在' },
        { status: 404 },
      )
    }

    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
