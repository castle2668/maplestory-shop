import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch } from '@/lib/backendClient'

interface ProductsResponse {
  data: Array<{
    id: string
    title: string
    price: number
    originPrice: number
    category: string
    imageUrl: string
    description: string | null
    isEnabled: boolean
  }>
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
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

    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = 10

    const result = await backendFetch<ProductsResponse>(
      `/products?page=${page}&limit=${limit}`,
      { accessToken },
    )

    // 轉換成前端期望的格式
    const products = result.data.map(p => ({
      id: p.id,
      title: p.title,
      price: p.price,
      origin_price: p.originPrice,
      category: p.category,
      imageUrl: p.imageUrl,
      description: p.description,
      is_enabled: p.isEnabled,
    }))

    return NextResponse.json({
      success: true,
      products,
      pagination: {
        current_page: result.meta.page,
        total_pages: result.meta.totalPages,
        total: result.meta.total,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得產品列表失敗'
    console.error('Get products error:', message)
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

    if (!data) {
      return NextResponse.json(
        { success: false, message: '缺少產品資料' },
        { status: 400 },
      )
    }

    const product = await backendFetch<{ id: string }>('/products', {
      method: 'POST',
      accessToken,
      body: {
        title: data.title,
        price: data.price,
        originPrice: data.origin_price || data.price,
        category: data.category,
        imageUrl: data.imageUrl,
        description: data.description,
      },
    })

    return NextResponse.json({
      success: true,
      message: '產品建立成功',
      productId: product.id,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '建立產品失敗'
    console.error('Add product error:', message)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
