import { NextRequest, NextResponse } from 'next/server'

import {
  addDocument,
  getDocument,
  updateDocument,
} from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'orders'
const CART_COLLECTION = 'cart'
const PRODUCT_COLLECTION = 'products'

// 簡化版：使用固定使用者 ID，實際應用中應該從認證中取得
const getUserId = (_request: NextRequest): string => {
  return 'default-user'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data } = body

    if (!data) {
      return NextResponse.json(
        { success: false, message: '缺少訂單資料' },
        { status: 400 }
      )
    }

    const userId = getUserId(request)

    // 取得購物車資料
    const cart = await getDocument(CART_COLLECTION, userId)

    if (!cart) {
      return NextResponse.json(
        { success: false, message: '購物車為空' },
        { status: 400 }
      )
    }

    const products = (cart as any).products || []

    if (products.length === 0) {
      return NextResponse.json(
        { success: false, message: '購物車為空' },
        { status: 400 }
      )
    }

    // 為每個購物車項目取得完整的商品資訊
    const orderProducts = await Promise.all(
      products.map(async (item: any) => {
        // 如果已經有 product 物件，直接使用
        if (item.product) {
          return {
            product_id: item.product_id,
            qty: item.qty || 1,
            final_total:
              item.final_total ||
              Number(item.product.price || 0) * (item.qty || 1),
            product: item.product,
          }
        }

        // 如果沒有 product 物件，從 Firestore 取得
        const product = await getDocument(PRODUCT_COLLECTION, item.product_id)
        if (!product) {
          return null
        }

        const price = Number((product as any).price || 0)
        const qty = item.qty || 1
        const final_total = price * qty

        return {
          product_id: item.product_id,
          qty,
          final_total,
          product: {
            id: (product as any).id,
            title: (product as any).title,
            imageUrl: (product as any).imageUrl,
            price,
            origin_price: (product as any).origin_price,
            category: (product as any).category,
          },
        }
      })
    )

    // 過濾掉 null 值（不存在的商品）
    const validProducts = orderProducts.filter(
      (item): item is NonNullable<typeof item> => item !== null
    )

    // 計算總金額
    const total = validProducts.reduce((sum: number, item: any) => {
      return sum + (item.final_total || 0)
    }, 0)

    // 取得優惠券資訊
    const coupon = (cart as any).coupon || null
    let final_total = total

    // 如果有優惠券，計算折扣
    if (coupon && coupon.percent) {
      const discount = (total * coupon.percent) / 100
      final_total = Math.max(0, total - discount)
    }

    // 建立訂單
    const orderId = await addDocument(COLLECTION_NAME, {
      user: data.user,
      message: data.message || '',
      products: validProducts,
      total,
      final_total,
      coupon,
      is_paid: false,
      status: 'pending',
    })

    // 清空購物車
    await updateDocument(CART_COLLECTION, userId, {
      products: [],
      coupon: null,
    })

    return NextResponse.json({
      success: true,
      message: '訂單建立成功',
      orderId,
    })
  } catch (error: any) {
    console.error('Create order error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '建立訂單失敗',
      },
      { status: 500 }
    )
  }
}
