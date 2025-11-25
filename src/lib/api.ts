import axios from 'axios'

// 確保環境變數正確讀取（客戶端和伺服器端）
const NEXT_PUBLIC_APIPATH =
  process.env.NEXT_PUBLIC_APIPATH || 'https://vue-course-api.hexschool.io'
const NEXT_PUBLIC_CUSTOMPATH = process.env.NEXT_PUBLIC_CUSTOMPATH || 'sealman'

// 從 cookie 讀取 token
const getCookie = (name: string): string => {
  if (typeof document === 'undefined') return ''
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift() || ''
  return ''
}

const myCookie = getCookie('hexToken')
axios.defaults.headers.common.Authorization = myCookie

const shopRequest = axios.create({
  baseURL: `${NEXT_PUBLIC_APIPATH}/api/${NEXT_PUBLIC_CUSTOMPATH}`,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

const userRequest = axios.create({
  baseURL: `${NEXT_PUBLIC_APIPATH}`,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

const uploadFileRequest = axios.create({
  baseURL: `${NEXT_PUBLIC_APIPATH}/api/${NEXT_PUBLIC_CUSTOMPATH}`,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
  withCredentials: true,
})

// 登入與驗證
export const apiSignin = (json: { username: string; password: string }) =>
  userRequest.post('/admin/signin', json)
export const apiLogout = () => userRequest.post('/logout')
export const apiUserCheck = () => userRequest.post('/api/user/check')

// 前台 Cart
export const apiGetCart = () => shopRequest.get('/cart')
export const apiRemoveCart = (id: string) => shopRequest.delete(`/cart/${id}`)
export const apiAddCart = (json: {
  data: { product_id: string; qty: number }
}) => shopRequest.post('/cart', json)
// 前台 Coupon
export const apiAddCoupon = (json: { data: { code: string } }) =>
  shopRequest.post('/coupon', json)
// 前台 Product
export const apiGetAllProducts = () => shopRequest.get('/products/all')
export const apiGetPageProducts = (page: number) =>
  shopRequest.get(`/products?page=${page}`)
export const apiGetProductDetail = (id: string) =>
  shopRequest.get(`/product/${id}`)
// 前台 Order
export const apiCreateOrder = (json: any) => shopRequest.post('/order', json)
export const apiGetOrder = (id: string) => shopRequest.get(`/order/${id}`)
export const apiPayOrder = (id: string) => shopRequest.post(`/pay/${id}`)

// 後台 Product
export const apiAdminGetProducts = (page: number) =>
  shopRequest.get(`/admin/products?page=${page}`)
export const apiAdminAddProduct = (json: any) =>
  shopRequest.post('/admin/product', json)
export const apiAdminUpdateProduct = (id: string, json: any) =>
  shopRequest.put(`/admin/product/${id}`, json)
export const apiAdminDeleteProduct = (id: string) =>
  shopRequest.delete(`/admin/product/${id}`)
// 後台 Coupon
export const apiAdminGetCoupon = (page: number) =>
  shopRequest.get(`/admin/coupons?page=${page}`)
export const apiAdminAddCoupon = (json: any) =>
  shopRequest.post('/admin/coupon', json)
export const apiAdminUpdateCoupon = (id: string, json: any) =>
  shopRequest.put(`/admin/coupon/${id}`, json)
export const apiAdminDeleteCoupon = (id: string) =>
  shopRequest.delete(`/admin/coupon/${id}`)
// 後台 Order
export const apiAdminGetOrder = (page: number) =>
  shopRequest.get(`/admin/orders?page=${page}`)
// 後台 Upload
export const apiAdminUploadFile = (formData: FormData) =>
  uploadFileRequest.post('/admin/upload', formData)
