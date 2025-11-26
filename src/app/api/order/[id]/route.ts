import { NextRequest, NextResponse } from 'next/server'

import { getDocument } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'orders'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await getDocument(COLLECTION_NAME, params.id)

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
