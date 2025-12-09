import { NextRequest, NextResponse } from 'next/server'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Next.js 16 中 params 可能是 Promise
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams

    // 代理請求到 API Gateway
    const response = await fetch(`${API_GATEWAY_URL}/api/orders/${id}/pay`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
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
    console.error('Pay order error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || '付款失敗',
      },
      { status: 500 }
    )
  }
}
