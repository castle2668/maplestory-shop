import { NextRequest } from 'next/server'

/**
 * 從請求中取得 token
 */
export const getTokenFromRequest = (request: NextRequest): string | null => {
  // 從 Authorization header 取得
  const authHeader = request.headers.get('authorization')
  if (authHeader) {
    return authHeader
  }

  // 從 cookie 取得
  const cookies = request.cookies.get('hexToken')
  if (cookies) {
    return cookies.value
  }

  return null
}

/**
 * 驗證 Firebase ID Token
 * 注意：這需要在伺服器端使用 Firebase Admin SDK
 * 目前簡化版本，實際應用中應該使用 Admin SDK 驗證
 */
export const verifyToken = async (
  _token: string
): Promise<{ valid: boolean; uid?: string; email?: string }> => {
  // 在客戶端，Firebase Auth 會自動管理 token
  // 在伺服器端，應該使用 Firebase Admin SDK 來驗證 token
  // 這裡簡化處理，實際應該使用 admin.auth().verifyIdToken(_token)

  // 暫時返回 true，實際應用中應該使用 Admin SDK
  // TODO: 實作 Firebase Admin SDK token 驗證
  return { valid: true }
}

/**
 * 檢查請求是否已認證
 * 簡化版本：檢查是否有 token，實際應用中應該驗證 token
 */
export const requireAuth = async (
  request: NextRequest
): Promise<{ authenticated: boolean; token?: string }> => {
  const token = getTokenFromRequest(request)

  if (!token) {
    return { authenticated: false }
  }

  // 在實際應用中，這裡應該驗證 token
  // const verification = await verifyToken(token)
  // return { authenticated: verification.valid, token }

  // 簡化版本：有 token 就認為已認證
  // 實際應該使用 Firebase Admin SDK 驗證
  return { authenticated: true, token }
}
