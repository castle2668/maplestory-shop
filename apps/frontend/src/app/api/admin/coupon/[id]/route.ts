import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

import { backendFetch, getErrorStatus } from '@/lib/backendClient'

export async function PUT(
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
    const body = await request.json()
    const { data } = body

    if (!data) {
      return NextResponse.json(
        { success: false, message: '缺少優惠券資料' },
        { status: 400 },
      )
    }

    await backendFetch(`/coupons/${resolvedParams.id}`, {
      method: 'PUT',
      accessToken,
      body: {
        code: data.code,
        title: data.title,
        percent: data.percent,
        dueDate: data.dueDate,
        isEnabled: data.isEnabled,
      },
    })

    return NextResponse.json({ success: true, message: '優惠券更新成功' })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '更新優惠券失敗'
    console.error('Update coupon error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}

export async function DELETE(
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

    await backendFetch(`/coupons/${resolvedParams.id}`, {
      method: 'DELETE',
      accessToken,
    })

    return NextResponse.json({ success: true, message: '優惠券刪除成功' })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '刪除優惠券失敗'
    console.error('Delete coupon error:', message)
    return NextResponse.json(
      { success: false, message },
      { status: getErrorStatus(error) },
    )
  }
}
