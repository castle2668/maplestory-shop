import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth'

import { auth } from './config'

/**
 * 管理員登入
 */
export const adminSignIn = async (
  email: string,
  password: string
): Promise<User> => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    )
    return userCredential.user
  } catch (error: any) {
    throw new Error(error.message || '登入失敗')
  }
}

/**
 * 登出
 */
export const adminSignOut = async (): Promise<void> => {
  try {
    await signOut(auth)
  } catch (error: any) {
    throw new Error(error.message || '登出失敗')
  }
}

/**
 * 檢查當前使用者認證狀態
 */
export const checkAuthState = (): Promise<User | null> => {
  return new Promise(resolve => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      unsubscribe()
      resolve(user)
    })
  })
}

/**
 * 取得當前使用者
 */
export const getCurrentUser = (): User | null => {
  return auth.currentUser
}
