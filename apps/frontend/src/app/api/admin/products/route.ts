import type { IPagination, IProduct } from '@maplestory-shop/shared-types'
import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

interface ProductsResponse {
  data: IProduct[]
  meta: IPagination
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
    const page = Number.parseInt(searchParams.get('page') || '1', 10)
    const limit = 10

    const result = await backendFetch<ProductsResponse>(
      `/products?page=${page}&limit=${limit}`,
      { accessToken },
    )

    return NextResponse.json({
      success: true,
      products: result.data,
      pagination: result.meta,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得產品列表失敗'
    console.error('Get products error:', message)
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
        originPrice: data.originPrice,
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
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
