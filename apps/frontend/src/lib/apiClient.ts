import type {
  ICart,
  ICoupon,
  IOrder,
  IPagination,
  IProduct,
} from '@maplestory-shop/shared-types'
import axios from 'axios'

// 使用本地 API 路由
const baseURL = ''

// 建立 axios 實例
const apiRequest = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// ─── API Response Types ────────────────────────────────────────────────────────

interface ApiSuccessResponse {
  success: boolean
  message?: string
}

interface CartResponse {
  data: ICart
}

interface ProductListResponse {
  products: IProduct[]
}

interface ProductPageResponse {
  products: IProduct[]
  pagination: IPagination
}

interface ProductDetailResponse {
  product: IProduct
}

interface CreateOrderResponse extends ApiSuccessResponse {
  orderId: string
}

interface OrderResponse {
  order: IOrder
}

interface CouponPageResponse {
  coupons: ICoupon[]
  pagination: IPagination
}

interface OrderPageResponse {
  orders: IOrder[]
  pagination: IPagination
}

// ─── Request Payload Types ─────────────────────────────────────────────────────

interface CreateOrderPayload {
  data: {
    user: {
      name: string
      email: string
      tel: string
      address: string
    }
    message: string
  }
}

interface ProductPayload {
  data: {
    title: string
    category: string
    originPrice: number
    price: number
    unit: string
    imageUrl: string
    content: string
    description: string
    isEnabled: boolean
  }
}

interface CouponPayload {
  data: {
    title: string
    code: string
    percent: number
    dueDate: number
    isEnabled: boolean
  }
}

// ─── 登入與驗證 ─────────────────────────────────────────────────────────────────

export const apiSignin = (json: { username: string; password: string }) =>
  apiRequest.post<ApiSuccessResponse>('/api/admin/signin', json)
export const apiLogout = () =>
  apiRequest.post<ApiSuccessResponse>('/api/logout')
export const apiUserCheck = () =>
  apiRequest.post<ApiSuccessResponse>('/api/user/check')

// ─── 前台 Cart ──────────────────────────────────────────────────────────────────

export const apiGetCart = () => apiRequest.get<CartResponse>('/api/cart')
export const apiRemoveCart = (id: string) =>
  apiRequest.delete<ApiSuccessResponse>(`/api/cart/${id}`)
export const apiAddCart = (json: {
  data: { productId: string; quantity: number }
}) => apiRequest.post<ApiSuccessResponse>('/api/cart', json)
export const apiUpdateCartQty = (id: string, quantity: number) =>
  apiRequest.put<ApiSuccessResponse>(`/api/cart/${id}`, { quantity })

// ─── 前台 Coupon ────────────────────────────────────────────────────────────────

export const apiAddCoupon = (json: { data: { code: string } }) =>
  apiRequest.post<ApiSuccessResponse>('/api/coupon', json)

// ─── 前台 Product ───────────────────────────────────────────────────────────────

export const apiGetAllProducts = () =>
  apiRequest.get<ProductListResponse>('/api/products/all')
export const apiGetPageProducts = (page: number) =>
  apiRequest.get<ProductPageResponse>(`/api/products?page=${page}`)
export const apiGetProductDetail = (id: string) =>
  apiRequest.get<ProductDetailResponse>(`/api/product/${id}`)

// ─── 前台 Order ─────────────────────────────────────────────────────────────────

export const apiCreateOrder = (json: CreateOrderPayload) =>
  apiRequest.post<CreateOrderResponse>('/api/order', json)
export const apiGetOrder = (id: string) =>
  apiRequest.get<OrderResponse>(`/api/order/${id}`)
export const apiPayOrder = (id: string) =>
  apiRequest.post<ApiSuccessResponse>(`/api/pay/${id}`)
export const apiCreateCheckoutSession = (id: string) =>
  apiRequest.post<{ checkoutUrl: string }>(`/api/checkout/${id}`)
export const apiVerifyPayment = (id: string) =>
  apiRequest.post<{ verified: boolean }>(`/api/verify-payment/${id}`)

// ─── 後台 Product ───────────────────────────────────────────────────────────────

export const apiAdminGetProducts = (page: number) =>
  apiRequest.get<ProductPageResponse>(`/api/admin/products?page=${page}`)
export const apiAdminAddProduct = (json: ProductPayload) =>
  apiRequest.post<ApiSuccessResponse>('/api/admin/products', json)
export const apiAdminUpdateProduct = (id: string, json: ProductPayload) =>
  apiRequest.put<ApiSuccessResponse>(`/api/admin/product/${id}`, json)
export const apiAdminDeleteProduct = (id: string) =>
  apiRequest.delete<ApiSuccessResponse>(`/api/admin/product/${id}`)

// ─── 後台 Coupon ────────────────────────────────────────────────────────────────

export const apiAdminGetCoupon = (page: number) =>
  apiRequest.get<CouponPageResponse>(`/api/admin/coupons?page=${page}`)
export const apiAdminAddCoupon = (json: CouponPayload) =>
  apiRequest.post<ApiSuccessResponse>('/api/admin/coupons', json)
export const apiAdminUpdateCoupon = (id: string, json: CouponPayload) =>
  apiRequest.put<ApiSuccessResponse>(`/api/admin/coupon/${id}`, json)
export const apiAdminDeleteCoupon = (id: string) =>
  apiRequest.delete<ApiSuccessResponse>(`/api/admin/coupon/${id}`)

// ─── 後台 Order ─────────────────────────────────────────────────────────────────

export const apiAdminGetOrder = (page: number) =>
  apiRequest.get<OrderPageResponse>(`/api/admin/orders?page=${page}`)
