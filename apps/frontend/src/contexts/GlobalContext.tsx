'use client'

import type { ICart } from '@maplestory-shop/shared-types'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { useAuth } from '@/contexts/AuthContext'
import {
  apiAddCart,
  apiAddCoupon,
  apiGetCart,
  apiRemoveCart,
  apiUpdateCartQty,
} from '@/lib/apiClient'

interface Cart extends ICart {}

interface GlobalState {
  isLoading: boolean
  cart: Cart
}

type GlobalAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CART'; payload: Cart }

const initialState: GlobalState = {
  isLoading: false,
  cart: {
    items: [],
    total: 0,
    finalTotal: 0,
    coupon: null,
  },
}

const globalReducer = (
  state: GlobalState,
  action: GlobalAction,
): GlobalState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'SET_CART':
      return { ...state, cart: action.payload }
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
    _newQty: number,
  ) => Promise<void>
  addCouponCode: (_couponCode: string) => Promise<void>
  updateMessage: (
    _message: string,
    _status: 'success' | 'danger' | 'warning' | 'info',
  ) => void
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined)

const GlobalProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation()
  const [state, dispatch] = useReducer(globalReducer, initialState)
  const router = useRouter()
  const { isAuthenticated, loading: authLoading } = useAuth()

  const updateLoading = useCallback((status: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: status })
  }, [])

  const getCart = useCallback(async () => {
    try {
      updateLoading(true)
      const response = await apiGetCart()
      const cartData = response.data.data || { items: [] }
      dispatch({
        type: 'SET_CART',
        payload: {
          items: cartData.items || [],
          total: cartData.total || 0,
          finalTotal: cartData.finalTotal || cartData.total || 0,
          coupon: cartData.coupon || null,
        },
      })
    } catch (error) {
      console.error('Failed to get cart:', error)
      toast.error(t('COMMON.ERROR'))
      dispatch({
        type: 'SET_CART',
        payload: {
          items: [],
          total: 0,
          finalTotal: 0,
          coupon: null,
        },
      })
    } finally {
      updateLoading(false)
    }
  }, [updateLoading, t])

  const updateMessage = useCallback(
    (message: string, status: 'success' | 'danger' | 'warning' | 'info') => {
      switch (status) {
        case 'success':
          toast.success(message)
          break
        case 'danger':
          toast.error(message)
          break
        case 'warning':
          toast.warning(message)
          break
        case 'info':
          toast.info(message)
          break
      }
    },
    [],
  )

  const removeCart = useCallback(
    async (id: string) => {
      try {
        updateLoading(true)
        const response = await apiRemoveCart(id)
        if (response.data.success) {
          updateMessage(t('MESSAGES.REMOVE_SUCCESS'), 'success')
          await getCart()
        } else {
          updateMessage(t('COMMON.ERROR'), 'danger')
        }
      } catch {
        updateMessage(t('COMMON.ERROR'), 'danger')
      } finally {
        updateLoading(false)
      }
    },
    [updateLoading, updateMessage, getCart, t],
  )

  const addToCart = useCallback(
    async (id: string, qty: number) => {
      if (!isAuthenticated) {
        void signIn('google', { callbackUrl: globalThis.location.href })
        return
      }
      try {
        updateLoading(true)
        const cart = {
          data: {
            productId: id,
            quantity: qty,
          },
        }
        const response = await apiAddCart(cart)
        if (response.data.success && response.data.message) {
          updateMessage(t('MESSAGES.ADD_TO_CART_SUCCESS'), 'success')
          await getCart()
        } else {
          updateMessage(t('COMMON.ERROR'), 'danger')
        }
      } catch {
        updateMessage(t('COMMON.ERROR'), 'danger')
      } finally {
        updateLoading(false)
      }
    },
    [isAuthenticated, updateLoading, updateMessage, getCart, t],
  )

  const buyNow = useCallback(
    async (id: string, qty: number) => {
      if (!isAuthenticated) {
        void signIn('google', { callbackUrl: globalThis.location.href })
        return
      }
      try {
        updateLoading(true)
        const cart = {
          data: {
            productId: id,
            quantity: qty,
          },
        }
        const response = await apiAddCart(cart)
        if (response.data.success && response.data.message) {
          updateMessage(t('MESSAGES.ADD_TO_CART_SUCCESS'), 'success')
          await getCart()
          router.push('/customerOrder')
        } else {
          updateMessage(t('COMMON.ERROR'), 'danger')
        }
      } catch {
        updateMessage(t('COMMON.ERROR'), 'danger')
      } finally {
        updateLoading(false)
      }
    },
    [isAuthenticated, updateLoading, updateMessage, getCart, t, router],
  )

  const updateQty = useCallback(
    async (cid: string, pid: string, newQty: number) => {
      if (newQty <= 0 || newQty > 10) {
        return
      }
      try {
        updateLoading(true)
        const response = await apiUpdateCartQty(cid, newQty)
        if (response.data.success) {
          updateMessage(t('MESSAGES.UPDATE_QTY_SUCCESS'), 'success')
          await getCart()
        } else {
          updateMessage(t('COMMON.ERROR'), 'danger')
        }
      } catch {
        updateMessage(t('COMMON.ERROR'), 'danger')
      } finally {
        updateLoading(false)
      }
    },
    [updateLoading, updateMessage, getCart, t],
  )

  const updateQtyBySelect = updateQty

  const addCouponCode = useCallback(
    async (couponCode: string) => {
      if (!couponCode || couponCode.trim() === '') {
        updateMessage(t('CART.ENTER_COUPON_CODE'), 'warning')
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
          updateMessage(t('CART.COUPON_SUCCESS'), 'success')
          await getCart()
        } else {
          // 處理 API 返回的錯誤訊息
          const errorMessage = response.data.message || t('CART.COUPON_ERROR')
          updateMessage(errorMessage, 'danger')
        }
      } catch (error) {
        const errorMessage =
          axios.isAxiosError(error) && error.response?.data?.message
            ? error.response.data.message
            : t('CART.COUPON_ERROR')
        updateMessage(errorMessage, 'danger')
      } finally {
        updateLoading(false)
      }
    },
    [updateLoading, updateMessage, getCart, t],
  )

  useEffect(() => {
    // 只有登入後才取得購物車
    if (!authLoading && isAuthenticated) {
      void getCart()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isAuthenticated])

  const contextValue = useMemo(
    () => ({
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
    }),
    [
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
    ],
  )

  return (
    <GlobalContext.Provider value={contextValue}>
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
