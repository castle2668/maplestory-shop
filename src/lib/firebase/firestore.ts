import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import { db } from './config'

/**
 * 將各種日期格式轉換為 Firestore Timestamp
 * 支援：ISO 字串、Unix timestamp (秒/毫秒)、Date 物件
 */
export const toFirestoreTimestamp = (date: any): Timestamp | null => {
  if (!date) return null
  // 如果已經是 Firestore Timestamp，直接返回
  if (date.seconds !== undefined && date.nanoseconds !== undefined) {
    return date
  }
  // 如果是 ISO 字串
  if (typeof date === 'string') {
    return Timestamp.fromDate(new Date(date))
  }
  // 如果是數字（Unix timestamp）
  if (typeof date === 'number') {
    // 判斷是秒還是毫秒：如果小於 1e12，假設是秒
    const milliseconds = date < 1e12 ? date * 1000 : date
    return Timestamp.fromDate(new Date(milliseconds))
  }
  // 如果是 Date 物件
  if (date instanceof Date) {
    return Timestamp.fromDate(date)
  }
  return null
}

/**
 * 將 Firestore Timestamp 轉換為 ISO 8601 字串 (UTC, 結尾有 Z)
 */
const convertTimestamp = (timestamp: any): string | null => {
  if (!timestamp) return null
  // 如果是 Firestore Timestamp 物件
  if (timestamp.seconds !== undefined) {
    // 轉換為 ISO 8601 字串 (UTC)
    return new Date(timestamp.seconds * 1000).toISOString()
  }
  // 如果已經是數字（Unix timestamp 秒）
  if (typeof timestamp === 'number') {
    return new Date(timestamp * 1000).toISOString()
  }
  // 如果已經是 ISO 字串，直接返回
  if (typeof timestamp === 'string') {
    return timestamp
  }
  return null
}

/**
 * 轉換文件中的 Timestamp 欄位為 ISO 8601 字串 (UTC)
 */
const convertDocumentTimestamps = (doc: any): any => {
  const converted = { ...doc }
  // 轉換常見的 timestamp 欄位
  const timestampFields = ['createdAt', 'updatedAt', 'paidAt']
  timestampFields.forEach(field => {
    if (converted[field]) {
      converted[field] = convertTimestamp(converted[field])
    }
  })
  // 特別處理 due_date：可能是 Firestore Timestamp 或 Unix timestamp (秒)
  if (converted.due_date) {
    converted.due_date = convertTimestamp(converted.due_date)
  }
  return converted
}

// 分頁輔助函數
export interface PaginationOptions {
  page: number
  pageSize?: number
  orderByField?: string
  orderByDirection?: 'asc' | 'desc'
}

export interface PaginatedResult<T> {
  data: T[]
  pagination: {
    total_pages: number
    current_page: number
    has_pre: boolean
    has_next: boolean
  }
}

/**
 * 取得所有文件（不分頁）
 */
export const getAllDocuments = async <T>(
  collectionName: string
): Promise<T[]> => {
  const snapshot = await getDocs(collection(db, collectionName))
  return snapshot.docs.map(doc =>
    convertDocumentTimestamps({ id: doc.id, ...doc.data() })
  ) as T[]
}

/**
 * 取得單一文件
 */
export const getDocument = async <T>(
  collectionName: string,
  docId: string
): Promise<T | null> => {
  const docRef = doc(db, collectionName, docId)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    return convertDocumentTimestamps({
      id: docSnap.id,
      ...docSnap.data(),
    }) as T
  }
  return null
}

/**
 * 新增文件
 */
export const addDocument = async <T>(
  collectionName: string,
  data: Omit<T, 'id'>
): Promise<string> => {
  const docRef = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  })
  return docRef.id
}

/**
 * 更新文件
 */
export const updateDocument = async <T>(
  collectionName: string,
  docId: string,
  data: Partial<T>
): Promise<void> => {
  const docRef = doc(db, collectionName, docId)
  await updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  })
}

/**
 * 設定文件（如果不存在則建立，存在則更新）
 */
export const setDocument = async <T>(
  collectionName: string,
  docId: string,
  data: Omit<T, 'id'>
): Promise<void> => {
  const docRef = doc(db, collectionName, docId)
  await setDoc(
    docRef,
    {
      ...data,
      updatedAt: Timestamp.now(),
    },
    { merge: true }
  )
}

/**
 * 刪除文件
 */
export const deleteDocument = async (
  collectionName: string,
  docId: string
): Promise<void> => {
  const docRef = doc(db, collectionName, docId)
  await deleteDoc(docRef)
}

/**
 * 取得分頁文件
 * 注意：Firestore 的分頁需要先取得總數，這裡簡化處理
 */
export const getPaginatedDocuments = async <T>(
  collectionName: string,
  options: PaginationOptions
): Promise<PaginatedResult<T>> => {
  const {
    page,
    pageSize = 10,
    orderByField = 'createdAt',
    orderByDirection = 'desc',
  } = options

  // 先取得總數（簡化版，實際應用可能需要優化）
  const allSnapshot = await getDocs(collection(db, collectionName))
  const total = allSnapshot.size
  const totalPages = Math.ceil(total / pageSize)

  // 計算需要跳過的數量
  const skip = (page - 1) * pageSize

  // 取得當前頁的資料
  let q = query(
    collection(db, collectionName),
    orderBy(orderByField, orderByDirection),
    limit(pageSize + skip)
  )

  const snapshot = await getDocs(q)
  const allDocs = snapshot.docs
  const pageDocs = allDocs.slice(skip, skip + pageSize)

  const data = pageDocs.map(doc =>
    convertDocumentTimestamps({ id: doc.id, ...doc.data() })
  ) as T[]

  return {
    data,
    pagination: {
      total_pages: totalPages,
      current_page: page,
      has_pre: page > 1,
      has_next: page < totalPages,
    },
  }
}

/**
 * 查詢文件（帶條件）
 */
export const queryDocuments = async <T>(
  collectionName: string,
  conditions: Array<{ field: string; operator: any; value: any }>
): Promise<T[]> => {
  let q = query(collection(db, collectionName))

  conditions.forEach(condition => {
    q = query(q, where(condition.field, condition.operator, condition.value))
  })

  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc =>
    convertDocumentTimestamps({ id: doc.id, ...doc.data() })
  ) as T[]
}
