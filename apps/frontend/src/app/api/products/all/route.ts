import type { IProduct } from '@maplestory-shop/shared-types'
import { NextResponse } from 'next/server'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

export async function GET() {
  try {
    const { data: products } = await backendFetch<IProduct[]>(
      '/products?limit=100',
    )

    return NextResponse.json({
      success: true,
      products,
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
