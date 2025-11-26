import axios from 'axios'

// 使用本地 API 路由（連接 Firebase）
// 空字串表示使用相對路徑，在伺服器端會使用內部路由，在客戶端會使用當前域名
const baseURL = ''

// 從 cookie 讀取 token
const getCookie = (name: string): string => {
  if (typeof document === 'undefined') return ''
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift() || ''
  return ''
}

// 建立 axios 實例
const apiRequest = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// 請求攔截器：自動加入 token
apiRequest.interceptors.request.use(
  config => {
    const token = getCookie('hexToken')
    if (token) {
      config.headers.Authorization = token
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
// 前台 Coupon
export const apiAddCoupon = (json: { data: { code: string } }) =>
  apiRequest.post('/api/coupon', json)
// 前台 Product
export const apiGetAllProducts = () => apiRequest.get('/api/products/all')
export const apiGetPageProducts = (page: number) =>
  apiRequest.get(`/api/products?page=${page}`)
export const apiGetProductDetail = (id: string) =>
  apiRequest.get(`/api/product/${id}`)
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
