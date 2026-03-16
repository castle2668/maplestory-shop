import type { IPagination, IProduct } from '@maplestory-shop/shared-types'
import { NextResponse } from 'next/server'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

interface ProductsResponse {
  data: IProduct[]
  meta: IPagination
}

export async function GET() {
  try {
    const result = await backendFetch<ProductsResponse>('/products?limit=100')

    return NextResponse.json({
      success: true,
      products: result.data,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得產品列表失敗'
    console.error('Get all products error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
