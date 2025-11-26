import { NextRequest, NextResponse } from 'next/server'

import { getDocument } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'orders'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Next.js 16 中 params 可能是 Promise
    const resolvedParams = params instanceof Promise ? await params : params
    const order = await getDocument(COLLECTION_NAME, resolvedParams.id)

    if (!order) {
      return NextResponse.json(
        { success: false, message: '訂單不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      order,
    })
  } catch (error: any) {
    console.error('Get order error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '取得訂單失敗',
      },
      { status: 500 }
    )
  }
}
