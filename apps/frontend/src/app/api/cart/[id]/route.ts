import { NextRequest, NextResponse } from 'next/server'

import { getDocument, updateDocument } from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'cart'

// 簡化版：使用固定使用者 ID，實際應用中應該從認證中取得
const getUserId = (_request: NextRequest): string => {
  return 'default-user'
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Next.js 16 中 params 可能是 Promise
    const resolvedParams = params instanceof Promise ? await params : params
    // params.id 是購物車項目的 product_id
    const productId = resolvedParams.id
    const userId = getUserId(request)

    const body = await request.json()
    const { qty } = body

    if (!qty || qty <= 0 || qty > 10) {
      return NextResponse.json(
        { success: false, message: '數量必須在 1 到 10 之間' },
        { status: 400 }
      )
    }

    // 取得購物車
    const cart = await getDocument(COLLECTION_NAME, userId)

    if (!cart) {
      return NextResponse.json(
        { success: false, message: '購物車不存在' },
        { status: 404 }
      )
    }

    const products = (cart as any).products || []
    const existingIndex = products.findIndex(
      (item: any) => item.product_id === productId
    )

    if (existingIndex < 0) {
      return NextResponse.json(
        { success: false, message: '商品不存在於購物車中' },
        { status: 404 }
      )
    }

    // 更新數量
    products[existingIndex].qty = qty

    await updateDocument(COLLECTION_NAME, userId, {
      products,
    })

    return NextResponse.json({
      success: true,
      message: '商品數量已更新',
    })
  } catch (error: any) {
    console.error('Update cart item quantity error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '更新商品數量失敗',
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Next.js 16 中 params 可能是 Promise
    const resolvedParams = params instanceof Promise ? await params : params
    // params.id 是購物車項目的 product_id
    const productId = resolvedParams.id
    const userId = getUserId(request)

    // 取得購物車
    const cart = await getDocument(COLLECTION_NAME, userId)

    if (!cart) {
      return NextResponse.json(
        { success: false, message: '購物車不存在' },
        { status: 404 }
      )
    }

    const products = (cart as any).products || []
    // 移除對應的商品
    const updatedProducts = products.filter(
      (item: any) => item.product_id !== productId
    )

    // 如果購物車變空，清除優惠券
    const updateData: any = { products: updatedProducts }
    if (updatedProducts.length === 0) {
      updateData.coupon = null
    }

    await updateDocument(COLLECTION_NAME, userId, updateData)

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
