import { NextRequest } from 'next/server'

import { getAdminAuth } from './admin'

/**
 * 從請求中取得 Firebase ID Token
 */
export const getTokenFromRequest = (request: NextRequest): string | null => {
  // 從 Authorization header 取得（API 請求會自動帶上）
  const authHeader = request.headers.get('authorization')
  if (authHeader) {
    return authHeader
  }

  return null
}

/**
 * 驗證 Firebase ID Token
 * 使用 Firebase Admin SDK 驗證 token
 */
export const verifyToken = async (
  token: string
): Promise<{ valid: boolean; uid?: string; email?: string }> => {
  try {
    const adminAuth = getAdminAuth()
    const decodedToken = await adminAuth.verifyIdToken(token)

    return {
      valid: true,
      uid: decodedToken.uid,
      email: decodedToken.email || undefined,
    }
  } catch (error) {
    console.error('Token verification failed:', error)
    return { valid: false }
  }
}

/**
 * 檢查請求是否已認證
 * 驗證 Firebase ID Token
 */
export const requireAuth = async (
  request: NextRequest
): Promise<
  | { authenticated: true; uid: string; email?: string }
  | { authenticated: false; error?: string }
> => {
  const token = getTokenFromRequest(request)

  if (!token) {
    return { authenticated: false, error: '缺少認證 token' }
  }

  const verification = await verifyToken(token)
  if (!verification.valid || !verification.uid) {
    return { authenticated: false, error: '無效的 token' }
  }

  return {
    authenticated: true,
    uid: verification.uid,
    email: verification.email,
  }
}
