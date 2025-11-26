import { NextResponse } from 'next/server'

import { getAllDocuments } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'products'

export async function GET() {
  try {
    const products = await getAllDocuments(COLLECTION_NAME)

    // 只回傳啟用的產品
    const enabledProducts = products.filter(
      (product: any) => product.is_enabled
    )

    return NextResponse.json({
      success: true,
      products: enabledProducts,
    })
  } catch (error: any) {
    console.error('Get all products error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '取得產品列表失敗',
      },
      { status: 500 }
    )
  }
}
