import { existsSync } from 'fs'
import { mkdir, writeFile } from 'fs/promises'
import { NextRequest, NextResponse } from 'next/server'
import { join } from 'path'

import { withNextAuth } from '@/lib/auth/middleware'

export async function POST(request: NextRequest) {
  return withNextAuth(request, async (_request, _auth) => {
    try {
      const formData = await request.formData()
      const file = formData.get('file') as File

      if (!file) {
        return NextResponse.json(
          { success: false, message: '沒有上傳檔案' },
          { status: 400 }
        )
      }

      // 檢查檔案類型
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
      ]
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json(
          { success: false, message: '不支援的檔案類型' },
          { status: 400 }
        )
      }

      // 讀取檔案
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // 產生唯一檔名
      const timestamp = Date.now()
      const randomStr = Math.random().toString(36).substring(2, 15)
      const extension = file.name.split('.').pop()
      const filename = `${timestamp}-${randomStr}.${extension}`

      // 確保 uploads 資料夾存在
      const uploadsDir = join(process.cwd(), 'public', 'uploads')
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true })
      }

      // 儲存檔案
      const filepath = join(uploadsDir, filename)
      await writeFile(filepath, buffer)

      // 回傳圖片 URL
      const imageUrl = `/uploads/${filename}`

      return NextResponse.json({
        success: true,
        imageUrl,
      })
    } catch (error: any) {
      console.error('Upload error:', error)
      return NextResponse.json(
        {
          success: false,
          message: error.message || '上傳失敗',
        },
        { status: 500 }
      )
    }
  })
}
