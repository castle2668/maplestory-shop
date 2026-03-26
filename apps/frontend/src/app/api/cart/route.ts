import type { ICart } from '@maplestory-shop/shared-types'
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

    const { data: cart } = await backendFetch<ICart>('/cart', { accessToken })

    return NextResponse.json({ success: true, data: cart })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得購物車失敗'
    console.error('Get cart error:', message)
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

    if (!data?.productId) {
      return NextResponse.json(
        { success: false, message: '缺少商品資料' },
        { status: 400 },
      )
    }

    await backendFetch('/cart', {
      method: 'POST',
      accessToken,
      body: {
        productId: data.productId,
        quantity: data.quantity || 1,
      },
    })

    return NextResponse.json({ success: true, message: '商品已加入購物車' })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '加入購物車失敗'
    console.error('Add to cart error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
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

    await backendFetch('/cart', { method: 'DELETE', accessToken })

    return NextResponse.json({ success: true, message: '購物車已清空' })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '清空購物車失敗'
    console.error('Clear cart error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
