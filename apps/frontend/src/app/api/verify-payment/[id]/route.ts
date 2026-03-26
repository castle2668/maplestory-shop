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

    const { data } = await backendFetch<{ verified: boolean }>(
      `/orders/${resolvedParams.id}/verify-payment`,
      { method: 'POST', accessToken },
    )

    return NextResponse.json({
      success: true,
      verified: data!.verified,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '驗證付款狀態失敗'
    console.error('Verify payment error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
