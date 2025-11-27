import { NextRequest, NextResponse } from 'next/server'

import {
  deleteDocument,
  getDocument,
  toFirestoreTimestamp,
  updateDocument,
} from '@/lib/firebase/firestore'
import { withAuth } from '@/lib/firebase/middleware'

const COLLECTION_NAME = 'coupons'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  return withAuth(request, async (_request, _auth) => {
    try {
      // Next.js 16 中 params 可能是 Promise
      const resolvedParams = params instanceof Promise ? await params : params
      const coupon = await getDocument(COLLECTION_NAME, resolvedParams.id)

      if (!coupon) {
        return NextResponse.json(
          { success: false, message: '優惠券不存在' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        success: true,
        coupon,
      })
    } catch (error: any) {
      console.error('Get coupon error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '取得優惠券失敗',
        },
        { status: 500 }
      )
    }
  })
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  return withAuth(request, async (_request, _auth) => {
    try {
      // Next.js 16 中 params 可能是 Promise
      const resolvedParams = params instanceof Promise ? await params : params
      const body = await request.json()
      const { data } = body

      if (!data) {
        return NextResponse.json(
          { success: false, message: '缺少優惠券資料' },
          { status: 400 }
        )
      }

      // 轉換 due_date 為 Firestore Timestamp
      const updateData = { ...data }
      if (updateData.due_date) {
        const timestamp = toFirestoreTimestamp(updateData.due_date)
        if (timestamp) {
          updateData.due_date = timestamp
        } else {
          delete updateData.due_date
        }
      }

      await updateDocument(COLLECTION_NAME, resolvedParams.id, updateData)

      return NextResponse.json({
        success: true,
        message: '優惠券更新成功',
      })
    } catch (error: any) {
      console.error('Update coupon error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '更新優惠券失敗',
        },
        { status: 500 }
      )
    }
  })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  return withAuth(request, async (_request, _auth) => {
    try {
      // Next.js 16 中 params 可能是 Promise
      const resolvedParams = params instanceof Promise ? await params : params
      await deleteDocument(COLLECTION_NAME, resolvedParams.id)

      return NextResponse.json({
        success: true,
        message: '優惠券刪除成功',
      })
    } catch (error: any) {
      console.error('Delete coupon error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '刪除優惠券失敗',
        },
        { status: 500 }
      )
    }
  })
}
