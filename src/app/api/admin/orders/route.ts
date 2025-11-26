import { NextRequest, NextResponse } from 'next/server'

import { getPaginatedDocuments } from '@/lib/firebase/firestore'
import { withAuth } from '@/lib/firebase/middleware'

const COLLECTION_NAME = 'orders'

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
        orders: result.data,
        pagination: result.pagination,
      })
    } catch (error: any) {
      console.error('Get orders error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '取得訂單列表失敗',
        },
        { status: 500 }
      )
    }
  })
}
