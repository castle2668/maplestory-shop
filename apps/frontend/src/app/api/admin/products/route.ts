import { NextRequest, NextResponse } from 'next/server'

import { withNextAuth } from '@/lib/auth/middleware'

// API Gateway URL（用於代理請求）
const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function GET(request: NextRequest) {
  return withNextAuth(request, async (_request, _auth) => {
    try {
      const searchParams = request.nextUrl.searchParams
      const page = searchParams.get('page') || '1'
      const pageSize = searchParams.get('pageSize') || '10'

      // 從 withNextAuth 取得的 accessToken
      const accessToken = _auth.accessToken

      // 代理請求到 API Gateway
      // 後台需要看到所有產品（包括未啟用的），所以加上 includeDisabled=true
      const url = new URL(`${API_GATEWAY_URL}/api/products`)
      url.searchParams.set('page', page)
      url.searchParams.set('pageSize', pageSize)
      url.searchParams.set('includeDisabled', 'true')

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      // 傳遞 accessToken 給 API Gateway
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`
      }

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers,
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
  })
}

export async function POST(request: NextRequest) {
  return withNextAuth(request, async (_request, _auth) => {
    try {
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

      const response = await fetch(`${API_GATEWAY_URL}/api/products`, {
        method: 'POST',
        headers,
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
      console.error('Add product error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '建立產品失敗',
        },
        { status: 500 }
      )
    }
  })
}
