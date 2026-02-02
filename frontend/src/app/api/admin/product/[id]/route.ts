import { NextRequest, NextResponse } from 'next/server'

import {
  deleteDocument,
  getDocument,
  updateDocument,
} from '@/lib/firebase/firestore'
import { withAuth } from '@/lib/firebase/middleware'

const COLLECTION_NAME = 'products'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  return withAuth(request, async (_request, _auth) => {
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
          { success: false, message: '缺少產品資料' },
          { status: 400 }
        )
      }

      await updateDocument(COLLECTION_NAME, resolvedParams.id, data)

      return NextResponse.json({
        success: true,
        message: '產品更新成功',
      })
    } catch (error: any) {
      console.error('Update product error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '更新產品失敗',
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
        message: '產品刪除成功',
      })
    } catch (error: any) {
      console.error('Delete product error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '刪除產品失敗',
        },
        { status: 500 }
      )
    }
  })
}
