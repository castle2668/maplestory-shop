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
    // 使用環境變數中的服務帳號憑證
    // 方式 1: 使用 JSON 字串（推薦用於 Vercel 等平台）
    if (process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT) {
      const serviceAccount = JSON.parse(
        process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT
      )
      adminApp = initializeApp({
        credential: cert(serviceAccount),
      })
    }
    // 方式 2: 使用個別環境變數
    else if (
      process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY
    ) {
      adminApp = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(
            /\\n/g,
            '\n'
          ),
        }),
      })
    }
    // 方式 3: 使用應用程式預設憑證（用於本地開發，需要設定 GOOGLE_APPLICATION_CREDENTIALS）
    else {
      adminApp = initializeApp()
    }

    adminAuth = getAuth(adminApp)
    return adminAuth
  } catch (error) {
    console.error('Failed to initialize Firebase Admin SDK:', error)
    throw new Error('Firebase Admin SDK 初始化失敗')
  }
}
