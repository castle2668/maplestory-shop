import { NextRequest, NextResponse } from 'next/server'

import { withNextAuth } from '@/lib/auth/middleware'

const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function GET(request: NextRequest) {
  return withNextAuth(request, async (_request, _auth) => {
    try {
      const searchParams = request.nextUrl.searchParams
      const page = searchParams.get('page') || '1'
      const pageSize = searchParams.get('pageSize') || '10'
      const includeDisabled = searchParams.get('includeDisabled') || 'true'

      const response = await fetch(
        `${API_GATEWAY_URL}/api/admin/coupons?page=${page}&pageSize=${pageSize}&includeDisabled=${includeDisabled}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${_auth.accessToken}`,
          },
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
      console.error('Get coupons error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '取得優惠券列表失敗',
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

      const response = await fetch(`${API_GATEWAY_URL}/api/admin/coupons`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${_auth.accessToken}`,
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
      console.error('Add coupon error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '建立優惠券失敗',
        },
        { status: 500 }
      )
    }
  })
}
