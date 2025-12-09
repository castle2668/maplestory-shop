import { NextRequest, NextResponse } from 'next/server'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (!body.data || !body.data.code) {
      return NextResponse.json(
        { success: false, message: '請輸入優惠券代碼' },
        { status: 400 }
      )
    }

    // 代理請求到 API Gateway
    const response = await fetch(`${API_GATEWAY_URL}/api/cart/coupon`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return NextResponse.json(
        {
          success: false,
          message:
            errorData.message || `API Gateway 回應錯誤: ${response.status}`,
        },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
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
