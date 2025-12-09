import { NextRequest, NextResponse } from 'next/server'

import { withNextAuth } from '@/lib/auth/middleware'

const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:2669'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  return withNextAuth(request, async (_request, _auth) => {
    try {
      // Next.js 16 中 params 可能是 Promise
      const resolvedParams = params instanceof Promise ? await params : params

      const response = await fetch(
        `${API_GATEWAY_URL}/api/admin/coupons/${resolvedParams.id}`,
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
      console.error('Get coupon error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '取得優惠券失敗',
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

      const response = await fetch(
        `${API_GATEWAY_URL}/api/admin/coupons/${resolvedParams.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${_auth.accessToken}`,
          },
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
      console.error('Update coupon error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '更新優惠券失敗',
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

      const response = await fetch(
        `${API_GATEWAY_URL}/api/admin/coupons/${resolvedParams.id}`,
        {
          method: 'DELETE',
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
      console.error('Delete coupon error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '刪除優惠券失敗',
        },
        { status: 500 }
      )
    }
  })
}
