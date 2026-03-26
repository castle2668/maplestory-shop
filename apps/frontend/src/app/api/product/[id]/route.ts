import type { IProduct } from '@maplestory-shop/shared-types'
import { NextRequest, NextResponse } from 'next/server'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } },
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { data: product } = await backendFetch<IProduct>(
      `/products/${resolvedParams.id}`,
    )

    return NextResponse.json({ success: true, product })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '取得產品失敗'
    console.error('Get product error:', message)

    if (message.includes('404') || message.includes('不存在')) {
      return NextResponse.json(
        { success: false, message: '產品不存在' },
        { status: 404 },
      )
    }

    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
