import type { IProduct } from '@maplestory-shop/shared-types'
import { NextRequest, NextResponse } from 'next/server'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get('page') || '1', 10)
    const limit = 10

    const { data: products, meta: pagination } = await backendFetch<IProduct[]>(
      `/products?page=${page}&limit=${limit}`,
    )

    return NextResponse.json({
      success: true,
      products,
      pagination,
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
