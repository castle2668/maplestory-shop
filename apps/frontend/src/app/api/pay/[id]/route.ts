import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } },
) {
  try {
    const token = await getToken({ req: request })
    const accessToken = token?.accessToken
    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: '請先登入' },
        { status: 401 },
      )
    }

    const resolvedParams = params instanceof Promise ? await params : params

    await backendFetch(`/orders/${resolvedParams.id}/paid`, {
      method: 'PUT',
      accessToken,
    })

    return NextResponse.json({
      success: true,
      message: '付款成功',
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '付款失敗'
    console.error('Pay order error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
