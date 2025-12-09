import { NextRequest, NextResponse } from 'next/server'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = searchParams.get('page') || '1'
    const pageSize = searchParams.get('pageSize') || '10'

    // 代理請求到 API Gateway
    const url = new URL(`${API_GATEWAY_URL}/api/products`)
    url.searchParams.set('page', page)
    url.searchParams.set('pageSize', pageSize)

    const response = await fetch(url.toString(), {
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
    console.error('Get products error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '取得產品列表失敗',
      },
      { status: 500 }
    )
  }
}
