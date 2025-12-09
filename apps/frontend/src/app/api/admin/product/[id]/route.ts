import { NextRequest, NextResponse } from 'next/server'

import { withNextAuth } from '@/lib/auth/middleware'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  return withNextAuth(request, async (_request, _auth) => {
    try {
      // Next.js 16 中 params 可能是 Promise
      const resolvedParams = params instanceof Promise ? await params : params

      // 從 withNextAuth 取得的 accessToken
      const accessToken = _auth.accessToken

      // 代理請求到 API Gateway
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      // 傳遞 accessToken 給 API Gateway
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`
      }

      const response = await fetch(
        `${API_GATEWAY_URL}/api/products/${resolvedParams.id}`,
        {
          method: 'GET',
          headers,
        }
      )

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
  })
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  return withNextAuth(request, async (_request, _auth) => {
    try {
      // Next.js 16 中 params 可能是 Promise
      const resolvedParams = params instanceof Promise ? await params : params
      const body = await request.json()

      if (!body.data) {
        return NextResponse.json(
          { success: false, message: '缺少產品資料' },
          { status: 400 }
        )
      }

      // 從 withNextAuth 取得的 accessToken
      const accessToken = _auth.accessToken

      // 代理請求到 API Gateway
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      // 傳遞 accessToken 給 API Gateway
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`
      }

      const response = await fetch(
        `${API_GATEWAY_URL}/api/products/${resolvedParams.id}`,
        {
          method: 'PUT',
          headers,
          body: JSON.stringify(body),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.message || `API Gateway 回應錯誤: ${response.status}`
        )
      }

      const data = await response.json()
      return NextResponse.json(data)
    } catch (error: any) {
      console.error('Update product error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '更新產品失敗',
        },
        { status: 500 }
      )
    }
  })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  return withNextAuth(request, async (_request, _auth) => {
    try {
      // Next.js 16 中 params 可能是 Promise
      const resolvedParams = params instanceof Promise ? await params : params

      // 從 withNextAuth 取得的 accessToken
      const accessToken = _auth.accessToken

      // 代理請求到 API Gateway
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      // 傳遞 accessToken 給 API Gateway
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`
      }

      const response = await fetch(
        `${API_GATEWAY_URL}/api/products/${resolvedParams.id}`,
        {
          method: 'DELETE',
          headers,
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.message || `API Gateway 回應錯誤: ${response.status}`
        )
      }

      const data = await response.json()
      return NextResponse.json(data)
    } catch (error: any) {
      console.error('Delete product error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '刪除產品失敗',
        },
        { status: 500 }
      )
    }
  })
}
