import { NextRequest, NextResponse } from 'next/server'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Next.js 16 中 params 可能是 Promise
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams

    // 代理請求到 API Gateway
    const response = await fetch(`${API_GATEWAY_URL}/api/products/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json(
          { success: false, message: '產品不存在' },
          { status: 404 }
        )
      }
      throw new Error(`API Gateway 回應錯誤: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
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
