import type { IProduct } from '@maplestory-shop/shared-types'
import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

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
    const { data: product } = await backendFetch<IProduct>(
      `/products/${resolvedParams.id}`,
      { accessToken },
    )

    return NextResponse.json({ success: true, product })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得產品失敗'
    console.error('Get product error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}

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
    const body = await request.json()
    const { data } = body

    if (!data) {
      return NextResponse.json(
        { success: false, message: '缺少產品資料' },
        { status: 400 },
      )
    }

    await backendFetch(`/products/${resolvedParams.id}`, {
      method: 'PUT',
      accessToken,
      body: {
        title: data.title,
        price: data.price,
        originPrice: data.originPrice,
        category: data.category,
        imageUrl: data.imageUrl,
        description: data.description,
        isEnabled: data.isEnabled,
      },
    })

    return NextResponse.json({ success: true, message: '產品更新成功' })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '更新產品失敗'
    console.error('Update product error:', message)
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

    await backendFetch(`/products/${resolvedParams.id}`, {
      method: 'DELETE',
      accessToken,
    })

    return NextResponse.json({ success: true, message: '產品刪除成功' })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '刪除產品失敗'
    console.error('Delete product error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
