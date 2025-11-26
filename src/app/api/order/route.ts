import { NextRequest, NextResponse } from 'next/server'

import { addDocument } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'orders'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data } = body

    if (!data) {
      return NextResponse.json(
        { success: false, message: '缺少訂單資料' },
        { status: 400 }
      )
    }

    const orderId = await addDocument(COLLECTION_NAME, {
      ...data,
      is_paid: false,
      status: 'pending',
    })

    return NextResponse.json({
      success: true,
      message: '訂單建立成功',
      orderId,
    })
  } catch (error: any) {
    console.error('Create order error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '建立訂單失敗',
      },
      { status: 500 }
    )
  }
}
