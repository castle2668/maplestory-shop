import { NextRequest, NextResponse } from 'next/server'

import { addDocument, getPaginatedDocuments } from '@/lib/firebase/firestore'
import { withAuth } from '@/lib/firebase/middleware'

const COLLECTION_NAME = 'products'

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
        products: result.data,
        pagination: result.pagination,
      })
    } catch (error: any) {
      console.error('Get products error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '取得產品列表失敗',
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
          { success: false, message: '缺少產品資料' },
          { status: 400 }
        )
      }

      const productId = await addDocument(COLLECTION_NAME, {
        ...data,
        is_enabled: data.is_enabled ?? true,
      })

      return NextResponse.json({
        success: true,
        message: '產品建立成功',
        productId,
      })
    } catch (error: any) {
      console.error('Add product error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '建立產品失敗',
        },
        { status: 500 }
      )
    }
  })
}
