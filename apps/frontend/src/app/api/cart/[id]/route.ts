import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

export async function PUT(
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
    const itemId = resolvedParams.id

    const body = await request.json()
    const { quantity } = body

    if (!quantity || quantity <= 0 || quantity > 10) {
      return NextResponse.json(
        { success: false, message: '數量必須在 1 到 10 之間' },
        { status: 400 },
      )
    }

    await backendFetch(`/cart/${itemId}`, {
      method: 'PUT',
      accessToken,
      body: { quantity },
    })

    return NextResponse.json({
      success: true,
      message: '商品數量已更新',
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '更新商品數量失敗'
    console.error('Update cart item error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}

export async function DELETE(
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
    const itemId = resolvedParams.id

    await backendFetch(`/cart/${itemId}`, {
      method: 'DELETE',
      accessToken,
    })

    return NextResponse.json({
      success: true,
      message: '商品已從購物車移除',
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '移除商品失敗'
    console.error('Delete cart item error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
