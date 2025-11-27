import { NextRequest, NextResponse } from 'next/server'

import {
  getDocument,
  queryDocuments,
  updateDocument,
} from '@/lib/firebase/firestore'

const COLLECTION_NAME = 'coupons'
const CART_COLLECTION = 'cart'

// 簡化版：使用固定使用者 ID，實際應用中應該從認證中取得
const getUserId = (_request: NextRequest): string => {
  return 'default-user'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data } = body

    if (!data || !data.code) {
      return NextResponse.json(
        { success: false, message: '請輸入優惠券代碼' },
        { status: 400 }
      )
    }

    // 查詢優惠券
    const coupons = await queryDocuments(COLLECTION_NAME, [
      { field: 'code', operator: '==', value: data.code },
      { field: 'is_enabled', operator: '==', value: true },
    ])

    if (coupons.length === 0) {
      return NextResponse.json(
        { success: false, message: '優惠券不存在或已失效' },
        { status: 404 }
      )
    }

    const coupon = coupons[0] as any

    // 檢查優惠券是否過期
    // 統一使用 UTC 時間戳進行比較，避免時區問題
    const now = Date.now() // 毫秒級 UTC timestamp

    if (coupon.due_date) {
      // 處理各種日期格式：Firestore Timestamp、ISO 字串、Unix timestamp
      let dueDateTimestamp: number
      if (coupon.due_date.seconds !== undefined) {
        // Firestore Timestamp 物件
        dueDateTimestamp = coupon.due_date.seconds * 1000
      } else if (typeof coupon.due_date === 'string') {
        // ISO 字串（經過 convertDocumentTimestamps 轉換）
        dueDateTimestamp = new Date(coupon.due_date).getTime()
      } else if (typeof coupon.due_date === 'number') {
        // Unix timestamp (秒) 或 (毫秒)
        // 判斷是秒還是毫秒：如果小於 1e12，假設是秒
        dueDateTimestamp =
          coupon.due_date < 1e12 ? coupon.due_date * 1000 : coupon.due_date
      } else {
        // 其他格式，嘗試直接使用
        dueDateTimestamp = new Date(coupon.due_date).getTime()
      }

      // 比較 UTC 時間戳
      if (dueDateTimestamp < now) {
        return NextResponse.json(
          { success: false, message: '優惠券已過期' },
          { status: 400 }
        )
      }
    }

    // 將優惠券套用到購物車
    const userId = getUserId(request)
    const cart = await getDocument(CART_COLLECTION, userId)

    if (cart) {
      // 更新購物車的優惠券資訊
      await updateDocument(CART_COLLECTION, userId, {
        coupon: {
          id: coupon.id,
          code: coupon.code,
          title: coupon.title,
          percent: coupon.percent,
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: '優惠券使用成功',
      coupon: {
        id: coupon.id,
        code: coupon.code,
        title: coupon.title,
        percent: coupon.percent,
      },
    })
  } catch (error: any) {
    console.error('Use coupon error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '使用優惠券失敗',
      },
      { status: 500 }
    )
  }
}
