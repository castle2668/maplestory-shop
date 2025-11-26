import { NextRequest, NextResponse } from 'next/server'

import { getDocument } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'products'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Next.js 16 中 params 可能是 Promise
    const resolvedParams = params instanceof Promise ? await params : params
    const product = await getDocument(COLLECTION_NAME, resolvedParams.id)

    if (!product) {
      return NextResponse.json(
        { success: false, message: '產品不存在' },
        { status: 404 }
      )
    }

    // 檢查產品是否啟用（is_enabled 可能是數字 1 或布林值 true）
    const isEnabled =
      (product as any).is_enabled === 1 || (product as any).is_enabled === true
    if (!isEnabled) {
      return NextResponse.json(
        { success: false, message: '產品不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      product,
    })
  } catch (error: any) {
    console.error('Get product error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '取得產品失敗',
      },
      { status: 500 }
    )
  }
}
