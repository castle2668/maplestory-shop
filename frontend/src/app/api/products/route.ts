import { NextRequest, NextResponse } from 'next/server'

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
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = 10

    const result = await backendFetch<ProductsResponse>(
      `/products?page=${page}&limit=${limit}`,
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
    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 },
    )
  }
}
