import type { IPagination, IProduct } from '@maplestory-shop/shared-types'
import { NextRequest, NextResponse } from 'next/server'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

interface ProductsResponse {
  data: IProduct[]
  meta: IPagination
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get('page') || '1', 10)
    const limit = 10

    const result = await backendFetch<ProductsResponse>(
      `/products?page=${page}&limit=${limit}`,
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
