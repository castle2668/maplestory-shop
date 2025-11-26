import { NextRequest, NextResponse } from 'next/server'

import { getDocument, updateDocument } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'cart'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cart = await getDocument(COLLECTION_NAME, params.id)

    if (!cart) {
      return NextResponse.json({
        success: true,
        cart: { id: params.id, products: [] },
      })
    }

    return NextResponse.json({
      success: true,
      cart,
    })
  } catch (error: any) {
    console.error('Get cart error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '取得購物車失敗',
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
    // 從購物車中移除特定商品
    const cart = await getDocument(COLLECTION_NAME, params.id)

    if (!cart) {
      return NextResponse.json(
        { success: false, message: '購物車不存在' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { productId } = body

    if (!productId) {
      return NextResponse.json(
        { success: false, message: '缺少商品 ID' },
        { status: 400 }
      )
    }

    const products = (cart as any).products || []
    const updatedProducts = products.filter(
      (item: any) => item.product_id !== productId
    )

    await updateDocument(COLLECTION_NAME, params.id, {
      products: updatedProducts,
    })

    return NextResponse.json({
      success: true,
      message: '商品已從購物車移除',
    })
  } catch (error: any) {
    console.error('Delete cart item error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '移除商品失敗',
      },
      { status: 500 }
    )
  }
}
