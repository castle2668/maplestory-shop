import { Timestamp } from 'firebase/firestore'
import { NextRequest, NextResponse } from 'next/server'

import { updateDocument } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'orders'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Next.js 16 中 params 可能是 Promise
    const resolvedParams = params instanceof Promise ? await params : params
    await updateDocument(COLLECTION_NAME, resolvedParams.id, {
      is_paid: true,
      status: 'paid',
      paidAt: Timestamp.now(),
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
