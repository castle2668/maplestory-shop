import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface CartResponse {
  id: string
  items: Array<{
    id: string
    productId: string
    quantity: number
    product: {
      id: string
      title: string
      price: number
      imageUrl: string
    }
    subtotal: number
  }>
  total: number
  finalTotal: number
  coupon: {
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

    const cart = await backendFetch<CartResponse>('/cart', { accessToken })

    // 轉換成前端期望的格式
    const carts = cart.items.map(item => ({
      id: item.id,
      product_id: item.productId,
      qty: item.quantity,
      final_total: item.subtotal,
      product: {
        id: item.product.id,
        title: item.product.title,
        price: item.product.price,
        imageUrl: item.product.imageUrl,
      },
    }))

    return NextResponse.json({
      success: true,
      data: {
        carts,
        total: cart.total,
        final_total: cart.finalTotal,
        coupon: cart.coupon,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得購物車失敗'
    console.error('Get cart error:', message)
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

    if (!data || !data.product_id) {
      return NextResponse.json(
        { success: false, message: '缺少商品資料' },
        { status: 400 },
      )
    }

    await backendFetch('/cart', {
      method: 'POST',
      accessToken,
      body: {
        productId: data.product_id,
        quantity: data.qty || 1,
      },
    })

    return NextResponse.json({
      success: true,
      message: '商品已加入購物車',
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '加入購物車失敗'
    console.error('Add to cart error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const token = await getToken({ req: request })
    const accessToken = token?.accessToken
    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: '請先登入' },
        { status: 401 },
      )
    }

    await backendFetch('/cart', {
      method: 'DELETE',
      accessToken,
    })

    return NextResponse.json({
      success: true,
      message: '購物車已清空',
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '清空購物車失敗'
    console.error('Clear cart error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
