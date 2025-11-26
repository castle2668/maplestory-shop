import { NextRequest, NextResponse } from 'next/server'

import {
  deleteDocument,
  getDocument,
  updateDocument,
} from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'products'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await getDocument(COLLECTION_NAME, params.id)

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
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { data } = body

    if (!data) {
      return NextResponse.json(
        { success: false, message: '缺少產品資料' },
        { status: 400 }
      )
    }

    await updateDocument(COLLECTION_NAME, params.id, data)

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
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteDocument(COLLECTION_NAME, params.id)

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
}
