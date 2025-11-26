'use client'

import { useRouter } from 'next/navigation'
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react'

import { apiAddCart, apiAddCoupon, apiGetCart, apiRemoveCart } from '@/lib/api'

interface CartItem {
  id: string
  product_id: string
  product: {
    id: string
    title: string
    imageUrl: string
    price: number
  }
  qty: number
  final_total: number
  coupon?: any
}

interface Cart {
  carts: CartItem[]
  total: number
  final_total: number
  coupon?: {
    id: string
    code: string
    title: string
    percent: number
  } | null
}

interface Message {
  message: string
  status: 'success' | 'danger' | 'warning' | 'info'
  timestamp: number
}

interface GlobalState {
  isLoading: boolean
  cart: Cart
  messages: Message[]
}

type GlobalAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CART'; payload: Cart }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'REMOVE_MESSAGE'; payload: number }
  | { type: 'REMOVE_MESSAGE_WITH_TIMING'; payload: number }

const initialState: GlobalState = {
  isLoading: false,
  cart: {
    carts: [],
    total: 0,
    final_total: 0,
  },
  messages: [],
}

const globalReducer = (
  state: GlobalState,
  action: GlobalAction
): GlobalState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'SET_CART':
      return { ...state, cart: action.payload }
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] }
    case 'REMOVE_MESSAGE':
      return {
        ...state,
        messages: state.messages.filter(
          msg => msg.timestamp !== action.payload
        ),
      }
    case 'REMOVE_MESSAGE_WITH_TIMING':
      return {
        ...state,
        messages: state.messages.filter(
          msg => msg.timestamp !== action.payload
        ),
      }
    default:
      return state
  }
}

interface GlobalContextType {
  state: GlobalState
  updateLoading: (_status: boolean) => void
  getCart: () => Promise<void>
  removeCart: (_id: string) => Promise<void>
  addToCart: (_id: string, _qty: number) => Promise<void>
  buyNow: (_id: string, _qty: number) => Promise<void>
  updateQty: (_cid: string, _pid: string, _newQty: number) => Promise<void>
  updateQtyBySelect: (
    _cid: string,
    _pid: string,
    _newQty: number
  ) => Promise<void>
  addCouponCode: (_couponCode: string) => Promise<void>
  updateMessage: (
    _message: string,
    _status: 'success' | 'danger' | 'warning' | 'info'
  ) => void
  removeMessage: (_timestamp: number) => void
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined)

const GlobalProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(globalReducer, initialState)
  const router = useRouter()

  const updateLoading = useCallback((status: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: status })
  }, [])

  const getCart = useCallback(async () => {
    try {
      updateLoading(true)
      const response = await apiGetCart()
      const cartData = response.data.data || { carts: [] }
      // 確保資料結構完整，包含 total、final_total 和 coupon
      dispatch({
        type: 'SET_CART',
        payload: {
          carts: cartData.carts || [],
          total: cartData.total || 0,
          final_total: cartData.final_total || cartData.total || 0,
          coupon: cartData.coupon || null,
        },
      })
    } catch (error) {
      console.error('Failed to get cart:', error)
      // 發生錯誤時，重置為空購物車
      dispatch({
        type: 'SET_CART',
        payload: {
          carts: [],
          total: 0,
          final_total: 0,
          coupon: null,
        },
      })
    } finally {
      updateLoading(false)
    }
  }, [updateLoading])

  const removeCart = async (id: string) => {
    try {
      updateLoading(true)
      const response = await apiRemoveCart(id)
      if (response.data.success) {
        updateMessage('產品刪除成功', 'success')
        await getCart()
      } else {
        updateMessage('Oops！出現錯誤了！', 'danger')
      }
    } catch {
      updateMessage('Oops！出現錯誤了！', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const addToCart = async (id: string, qty: number) => {
    try {
      updateLoading(true)
      const cart = {
        data: {
          product_id: id,
          qty,
        },
      }
      const response = await apiAddCart(cart)
      if (response.data.success && response.data.message) {
        updateMessage('產品加入購物車成功', 'success')
        await getCart()
      } else {
        updateMessage('Oops！出現錯誤了！', 'danger')
      }
    } catch {
      updateMessage('Oops！出現錯誤了！', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const buyNow = async (id: string, qty: number) => {
    try {
      updateLoading(true)
      const cart = {
        data: {
          product_id: id,
          qty,
        },
      }
      const response = await apiAddCart(cart)
      if (response.data.success && response.data.message) {
        updateMessage('產品加入購物車成功', 'success')
        await getCart()
        router.push('/customerOrder')
      } else {
        updateMessage('Oops！出現錯誤了！', 'danger')
      }
    } catch {
      updateMessage('Oops！出現錯誤了！', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const updateQty = async (cid: string, pid: string, newQty: number) => {
    if (newQty <= 0 || newQty > 10) {
      return
    }
    try {
      updateLoading(true)
      const cart = {
        data: {
          product_id: pid,
          qty: newQty,
        },
      }
      await apiAddCart(cart)
      const response = await apiRemoveCart(cid)
      if (response.data.success) {
        updateMessage('產品數量已更新', 'success')
        await getCart()
      } else {
        updateMessage('Oops！出現錯誤了！', 'danger')
      }
    } catch {
      updateMessage('Oops！出現錯誤了！', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const updateQtyBySelect = async (
    cid: string,
    pid: string,
    newQty: number
  ) => {
    if (newQty <= 0 || newQty > 10) {
      return
    }
    try {
      updateLoading(true)
      const cart = {
        data: {
          product_id: pid,
          qty: newQty,
        },
      }
      await apiAddCart(cart)
      const response = await apiRemoveCart(cid)
      if (response.data.success) {
        updateMessage('產品數量已更新', 'success')
        await getCart()
      } else {
        updateMessage('Oops！出現錯誤了！', 'danger')
      }
    } catch {
      updateMessage('Oops！出現錯誤了！', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const addCouponCode = async (couponCode: string) => {
    if (!couponCode || couponCode.trim() === '') {
      updateMessage('請輸入優惠券代碼', 'warning')
      return
    }

    try {
      updateLoading(true)
      const coupon = {
        data: {
          code: couponCode.trim(),
        },
      }
      const response = await apiAddCoupon(coupon)
      if (response.data.success) {
        updateMessage('優惠碼套用成功', 'success')
        await getCart()
      } else {
        // 處理 API 返回的錯誤訊息
        const errorMessage = response.data.message || '優惠券套用失敗'
        updateMessage(errorMessage, 'danger')
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || '優惠券套用失敗'
      updateMessage(errorMessage, 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const updateMessage = (
    message: string,
    status: 'success' | 'danger' | 'warning' | 'info'
  ) => {
    const timestamp = Math.floor(new Date().getTime() / 1000)
    dispatch({ type: 'ADD_MESSAGE', payload: { message, status, timestamp } })
    setTimeout(() => {
      dispatch({ type: 'REMOVE_MESSAGE_WITH_TIMING', payload: timestamp })
    }, 5000)
  }

  const removeMessage = (timestamp: number) => {
    dispatch({ type: 'REMOVE_MESSAGE', payload: timestamp })
  }

  useEffect(() => {
    getCart()
  }, [getCart])

  return (
    <GlobalContext.Provider
      value={{
        state,
        updateLoading,
        getCart,
        removeCart,
        addToCart,
        buyNow,
        updateQty,
        updateQtyBySelect,
        addCouponCode,
        updateMessage,
        removeMessage,
      }}
    >
      {children}
    </GlobalContext.Provider>
  )
}

export const useGlobal = () => {
  const context = useContext(GlobalContext)
  if (context === undefined) {
    throw new Error('useGlobal must be used within a GlobalProvider')
  }
  return context
}

export default GlobalProvider
