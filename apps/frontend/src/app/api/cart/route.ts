import { NextRequest, NextResponse } from 'next/server'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function GET(request: NextRequest) {
  try {
    // 代理請求到 API Gateway
    const response = await fetch(`${API_GATEWAY_URL}/api/cart`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`API Gateway 回應錯誤: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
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

    if (!body.data || !body.data.product_id) {
      return NextResponse.json(
        { success: false, message: '缺少商品資料' },
        { status: 400 }
      )
    }

    // 代理請求到 API Gateway
    const response = await fetch(`${API_GATEWAY_URL}/api/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        errorData.message || `API Gateway 回應錯誤: ${response.status}`
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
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
