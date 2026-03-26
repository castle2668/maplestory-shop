// ─── User ────────────────────────────────────────────────────────────────────

export type UserRole = 'USER' | 'ADMIN'

export interface IUser {
  id: string
  email: string
  name: string | null
  role: UserRole
}

// ─── Product ──────────────────────────────────────────────────────────────────

export interface IProduct {
  id: string
  title: string
  category: string
  price: number
  originPrice: number
  imageUrl: string
  description: string | null
  content: string | null
  unit?: string
  isEnabled: boolean
}

// ─── Coupon ───────────────────────────────────────────────────────────────────

export interface ICoupon {
  id: string
  code: string
  title: string
  percent: number
  dueDate: string
  isEnabled: boolean
}

export interface ICouponSummary {
  code: string
  title: string
  percent: number
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export interface ICartItem {
  id: string
  productId: string
  quantity: number
  finalTotal: number
  product: {
    id: string
    title: string
    imageUrl: string
    price: number
  }
}

export interface ICart {
  items: ICartItem[]
  total: number
  finalTotal: number
  coupon: ICouponSummary | null
}

// ─── Order ────────────────────────────────────────────────────────────────────

export interface IOrderItem {
  id: string
  productId: string
  quantity: number
  price: number
  finalTotal: number
  product: {
    id: string
    title: string
    imageUrl: string
  }
}

export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELLED'

export interface IOrder {
  id: string
  total: number
  finalTotal: number
  status: OrderStatus
  paidAt: string | null
  message: string | null
  createdAt: string
  user?: {
    id: string
    email: string
    name: string
  }
  recipientName: string
  recipientPhone: string
  recipientAddress: string
  recipientEmail: string
  items: IOrderItem[]
  coupon: ICouponSummary | null
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface IPagination {
  total: number
  page: number
  totalPages: number
}
