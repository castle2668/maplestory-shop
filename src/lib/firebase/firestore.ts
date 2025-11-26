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
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as T[]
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
    return { id: docSnap.id, ...docSnap.data() } as T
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

  const data = pageDocs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as T[]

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
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as T[]
}
