import { NextRequest, NextResponse } from 'next/server'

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
    const resolvedParams = params instanceof Promise ? await params : params
    const product = await backendFetch<Product>(
      `/products/${resolvedParams.id}`,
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

    if (message.includes('404') || message.includes('不存在')) {
      return NextResponse.json(
        { success: false, message: '產品不存在' },
        { status: 404 },
      )
    }

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 },
    )
  }
}
