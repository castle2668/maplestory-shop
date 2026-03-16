import { NextResponse } from 'next/server'

export async function POST() {
  // JWT 是 stateless，後端不需要做任何事
  // 前端只需清除 localStorage 的 token
  return NextResponse.json({
    success: true,
    message: '登出成功',
  })
}
