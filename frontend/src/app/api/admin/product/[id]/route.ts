import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface Product {
  id: string
  title: string
  price: number
  originPrice: number
  category: string
  imageUrl: string
  content: string | null
  description: string | null
  isEnabled: boolean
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
    const product = await backendFetch<Product>(
      `/products/${resolvedParams.id}`,
      { accessToken },
    )

    // 轉換成前端期望的格式
    const formattedProduct = {
      id: product.id,
      title: product.title,
      price: product.price,
      origin_price: product.originPrice,
      category: product.category,
      imageUrl: product.imageUrl,
      content: product.content,
      description: product.description,
      is_enabled: product.isEnabled,
    }

    return NextResponse.json({
      success: true,
      product: formattedProduct,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得產品失敗'
    console.error('Get product error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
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
        originPrice: data.origin_price,
        category: data.category,
        imageUrl: data.imageUrl,
        description: data.description,
        isEnabled: data.is_enabled,
      },
    })

    return NextResponse.json({
      success: true,
      message: '產品更新成功',
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '更新產品失敗'
    console.error('Update product error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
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

    return NextResponse.json({
      success: true,
      message: '產品刪除成功',
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '刪除產品失敗'
    console.error('Delete product error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
