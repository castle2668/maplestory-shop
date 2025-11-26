import { NextRequest, NextResponse } from 'next/server'

import { addDocument, getPaginatedDocuments } from '@/lib/firebase/firestore'
import { withAuth } from '@/lib/firebase/middleware'

const COLLECTION_NAME = 'coupons'

export async function GET(request: NextRequest) {
  return withAuth(request, async (_request, _auth) => {
    try {
      const searchParams = request.nextUrl.searchParams
      const page = parseInt(searchParams.get('page') || '1', 10)

      const result = await getPaginatedDocuments(COLLECTION_NAME, {
        page,
        pageSize: 10,
        orderByField: 'createdAt',
        orderByDirection: 'desc',
      })

      return NextResponse.json({
        success: true,
        coupons: result.data,
        pagination: result.pagination,
      })
    } catch (error: any) {
      console.error('Get coupons error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '取得優惠券列表失敗',
        },
        { status: 500 }
      )
    }
  })
}

export async function POST(request: NextRequest) {
  return withAuth(request, async (_request, _auth) => {
    try {
      const body = await request.json()
      const { data } = body

      if (!data) {
        return NextResponse.json(
          { success: false, message: '缺少優惠券資料' },
          { status: 400 }
        )
      }

      const couponId = await addDocument(COLLECTION_NAME, {
        ...data,
        is_enabled: data.is_enabled ?? true,
      })

      return NextResponse.json({
        success: true,
        message: '優惠券建立成功',
        couponId,
      })
    } catch (error: any) {
      console.error('Add coupon error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '建立優惠券失敗',
        },
        { status: 500 }
      )
    }
  })
}
