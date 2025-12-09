import { NextResponse } from 'next/server'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function GET() {
  try {
    // 代理請求到 API Gateway
    const response = await fetch(`${API_GATEWAY_URL}/api/products/all`, {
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
    console.error('Get all products error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '取得產品列表失敗',
      },
      { status: 500 }
    )
  }
}
