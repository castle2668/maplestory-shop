import { App, cert, getApps, initializeApp } from 'firebase-admin/app'
import { Auth, getAuth } from 'firebase-admin/auth'

let adminApp: App | undefined
let adminAuth: Auth | undefined

/**
 * 初始化 Firebase Admin SDK
 */
export const getAdminAuth = (): Auth => {
  // 如果已經初始化，直接返回
  if (adminAuth) {
    return adminAuth
  }

  // 檢查是否已經有 app
  const existingApps = getApps()
  if (existingApps.length > 0) {
    adminApp = existingApps[0]
    adminAuth = getAuth(adminApp)
    return adminAuth
  }

  // 初始化新的 app
  try {
    if (!process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT) {
      throw new Error('缺少 FIREBASE_ADMIN_SERVICE_ACCOUNT 環境變數')
    }

    const serviceAccount = JSON.parse(
      process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT
    )
    adminApp = initializeApp({
      credential: cert(serviceAccount),
    })

    adminAuth = getAuth(adminApp)
    return adminAuth
  } catch (error) {
    console.error('Failed to initialize Firebase Admin SDK:', error)
    throw new Error('Firebase Admin SDK 初始化失敗')
  }
}
