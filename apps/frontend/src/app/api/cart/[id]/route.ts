import { NextRequest, NextResponse } from 'next/server'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Next.js 16 中 params 可能是 Promise
    const resolvedParams = params instanceof Promise ? await params : params
    const productId = resolvedParams.id

    const body = await request.json()

    if (!body.qty || body.qty <= 0 || body.qty > 10) {
      return NextResponse.json(
        { success: false, message: '數量必須在 1 到 10 之間' },
        { status: 400 }
      )
    }

    // 代理請求到 API Gateway
    const response = await fetch(`${API_GATEWAY_URL}/api/cart/${productId}`, {
      method: 'PUT',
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
    const productId = resolvedParams.id

    // 代理請求到 API Gateway
    const response = await fetch(`${API_GATEWAY_URL}/api/cart/${productId}`, {
      method: 'DELETE',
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
