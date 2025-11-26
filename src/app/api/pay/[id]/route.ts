import { NextRequest, NextResponse } from 'next/server'

import { updateDocument } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'orders'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await updateDocument(COLLECTION_NAME, params.id, {
      is_paid: true,
      status: 'paid',
      paidAt: new Date().toISOString(),
    })

    return NextResponse.json({
      success: true,
      message: '付款成功',
    })
  } catch (error: any) {
    console.error('Pay order error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '付款失敗',
      },
      { status: 500 }
    )
  }
}
