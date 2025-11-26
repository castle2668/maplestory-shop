import { NextRequest, NextResponse } from 'next/server'

import {
  getDocument,
  setDocument,
  updateDocument,
} from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'cart'
const PRODUCT_COLLECTION = 'products'

// 簡化版：使用固定使用者 ID，實際應用中應該從認證中取得
const getUserId = (_request: NextRequest): string => {
  // 這裡可以從 cookie 或 header 中取得使用者 ID
  // 暫時使用固定值，實際應用需要實作使用者認證
  return 'default-user'
}

export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request)

    // 嘗試取得現有的購物車
    const carts = await getDocument(COLLECTION_NAME, userId)

    if (!carts) {
      return NextResponse.json({
        success: true,
        data: {
          carts: [],
          total: 0,
          final_total: 0,
          coupon: null,
        },
      })
    }

    const products = (carts as any).products || []

    // 為每個購物車項目取得完整的商品資訊
    const cartsWithProducts = await Promise.all(
      products.map(async (item: any) => {
        // 如果已經有 product 物件，直接使用
        if (item.product) {
          return {
            ...item,
            id: item.id || item.product_id, // 確保有 id
            final_total:
              item.final_total ||
              Number(item.product.price || 0) * (item.qty || 1),
          }
        }

        // 如果沒有 product 物件，從 Firestore 取得
        const product = await getDocument(PRODUCT_COLLECTION, item.product_id)
        if (!product) {
          // 如果商品不存在，跳過這個項目
          return null
        }

        const price = Number((product as any).price || 0)
        const qty = item.qty || 1
        const final_total = price * qty

        return {
          id: item.id || item.product_id,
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
          coupon: item.coupon,
        }
      })
    )

    // 過濾掉 null 值（不存在的商品）
    const validCarts = cartsWithProducts.filter(
      (item): item is NonNullable<typeof item> => item !== null
    )

    // 計算總金額
    const total = validCarts.reduce((sum: number, item: any) => {
      return sum + (item.final_total || 0)
    }, 0)

    // 取得購物車的優惠券資訊
    const cartCoupon = (carts as any).coupon || null
    let final_total = total

    // 如果有優惠券，計算折扣
    if (cartCoupon && cartCoupon.percent) {
      const discount = (total * cartCoupon.percent) / 100
      final_total = Math.max(0, total - discount)
    }

    return NextResponse.json({
      success: true,
      data: {
        carts: validCarts,
        total,
        final_total,
        coupon: cartCoupon,
      },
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data } = body

    if (!data || !data.product_id) {
      return NextResponse.json(
        { success: false, message: '缺少商品資料' },
        { status: 400 }
      )
    }

    const userId = getUserId(request)

    // 檢查是否已有購物車
    let cart = await getDocument(COLLECTION_NAME, userId)

    if (!cart) {
      // 建立新購物車，使用 userId 作為文件 ID
      await setDocument(COLLECTION_NAME, userId, {
        userId,
        products: [data],
      })
    } else {
      // 更新現有購物車
      const products = (cart as any).products || []
      const existingIndex = products.findIndex(
        (item: any) => item.product_id === data.product_id
      )

      if (existingIndex >= 0) {
        // 更新數量
        products[existingIndex].qty += data.qty || 1
      } else {
        // 新增商品
        products.push(data)
      }

      await updateDocument(COLLECTION_NAME, userId, {
        products,
      })
    }

    return NextResponse.json({
      success: true,
      message: '商品已加入購物車',
    })
  } catch (error: any) {
    console.error('Add to cart error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '加入購物車失敗',
      },
      { status: 500 }
    )
  }
}
