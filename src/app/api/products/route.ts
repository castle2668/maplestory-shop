import { NextRequest, NextResponse } from 'next/server'

import { getPaginatedDocuments } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'products'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1', 10)

    const result = await getPaginatedDocuments(COLLECTION_NAME, {
      page,
      pageSize: 10,
      orderByField: 'createdAt',
      orderByDirection: 'desc',
    })

    // 只回傳啟用的產品
    const enabledProducts = result.data.filter(
      (product: any) => product.is_enabled
    )

    return NextResponse.json({
      success: true,
      products: enabledProducts,
      pagination: result.pagination,
    })
  } catch (error: any) {
    console.error('Get products error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '取得產品列表失敗',
      },
      { status: 500 }
    )
  }
}
