import axios from 'axios'

import { auth } from '@/lib/firebase/config'

// 使用本地 API 路由（連接 Firebase 或作為 API Gateway 的代理）
// 空字串表示使用相對路徑，在伺服器端會使用內部路由，在客戶端會使用當前域名
const baseURL = ''

// 建立 axios 實例
const apiRequest = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// 請求攔截器：自動加入 Firebase ID Token
apiRequest.interceptors.request.use(
  async config => {
    // 只在客戶端執行
    if (typeof window !== 'undefined' && auth.currentUser) {
      try {
        // 直接從 Firebase Auth 取得最新的 ID Token
        const token = await auth.currentUser.getIdToken()
        if (token) {
          config.headers.Authorization = token
        }
      } catch (error) {
        // Token 取得失敗時不中斷請求，讓後端處理
        console.error('Failed to get Firebase ID token:', error)
      }
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

const uploadFileRequest = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
  withCredentials: true,
})

// 登入與驗證
export const apiSignin = (json: { username: string; password: string }) =>
  apiRequest.post('/api/admin/signin', json)
export const apiLogout = () => apiRequest.post('/api/logout')
export const apiUserCheck = () => apiRequest.post('/api/user/check')

// 前台 Cart
export const apiGetCart = () => apiRequest.get('/api/cart')
export const apiRemoveCart = (id: string) =>
  apiRequest.delete(`/api/cart/${id}`)
export const apiAddCart = (json: {
  data: { product_id: string; qty: number }
}) => apiRequest.post('/api/cart', json)
export const apiUpdateCartQty = (id: string, qty: number) =>
  apiRequest.put(`/api/cart/${id}`, { qty })
// 前台 Coupon
export const apiAddCoupon = (json: { data: { code: string } }) =>
  apiRequest.post('/api/coupon', json)
// 前台 Product（通過 Next.js API routes 代理到 API Gateway）
export const apiGetAllProducts = () => apiRequest.get('/api/products/all')
export const apiGetPageProducts = (page: number) =>
  apiRequest.get(`/api/products?page=${page}`)
export const apiGetProductDetail = (id: string) =>
  apiRequest.get(`/api/products/${id}`)
// 前台 Order
export const apiCreateOrder = (json: any) => apiRequest.post('/api/order', json)
export const apiGetOrder = (id: string) => apiRequest.get(`/api/order/${id}`)
export const apiPayOrder = (id: string) => apiRequest.post(`/api/pay/${id}`)

// 後台 Product
export const apiAdminGetProducts = (page: number) =>
  apiRequest.get(`/api/admin/products?page=${page}`)
export const apiAdminAddProduct = (json: any) =>
  apiRequest.post('/api/admin/products', json)
export const apiAdminUpdateProduct = (id: string, json: any) =>
  apiRequest.put(`/api/admin/product/${id}`, json)
export const apiAdminDeleteProduct = (id: string) =>
  apiRequest.delete(`/api/admin/product/${id}`)
// 後台 Coupon
export const apiAdminGetCoupon = (page: number) =>
  apiRequest.get(`/api/admin/coupons?page=${page}`)
export const apiAdminAddCoupon = (json: any) =>
  apiRequest.post('/api/admin/coupons', json)
export const apiAdminUpdateCoupon = (id: string, json: any) =>
  apiRequest.put(`/api/admin/coupon/${id}`, json)
export const apiAdminDeleteCoupon = (id: string) =>
  apiRequest.delete(`/api/admin/coupon/${id}`)
// 後台 Order
export const apiAdminGetOrder = (page: number) =>
  apiRequest.get(`/api/admin/orders?page=${page}`)
// 後台 Upload
export const apiAdminUploadFile = (formData: FormData) =>
  uploadFileRequest.post('/api/admin/upload', formData)
