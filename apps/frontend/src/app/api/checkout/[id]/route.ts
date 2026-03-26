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

    const { data } = await backendFetch<{ checkoutUrl: string }>(
      `/orders/${resolvedParams.id}/checkout`,
      { method: 'POST', accessToken },
    )

    return NextResponse.json({
      success: true,
      checkoutUrl: data!.checkoutUrl,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '建立付款連結失敗'
    console.error('Create checkout session error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
