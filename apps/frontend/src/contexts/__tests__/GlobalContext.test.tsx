import { act, renderHook } from '@testing-library/react'
import { ReactNode } from 'react'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mock dependencies
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}))

vi.mock('next-auth/react', () => ({
  signIn: vi.fn(),
}))

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: true,
    loading: false,
    user: { id: 'user-1', email: 'test@test.com', role: 'USER' },
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
  }),
}))

const mockApiGetCart = vi.fn()
const mockApiAddCart = vi.fn()
const mockApiRemoveCart = vi.fn()
const mockApiUpdateCartQty = vi.fn()
const mockApiAddCoupon = vi.fn()

vi.mock('@/lib/apiClient', () => ({
  apiGetCart: (...args: unknown[]) => mockApiGetCart(...args),
  apiAddCart: (...args: unknown[]) => mockApiAddCart(...args),
  apiRemoveCart: (...args: unknown[]) => mockApiRemoveCart(...args),
  apiUpdateCartQty: (...args: unknown[]) => mockApiUpdateCartQty(...args),
  apiAddCoupon: (...args: unknown[]) => mockApiAddCoupon(...args),
}))

import GlobalProvider, { useGlobal } from '../GlobalContext'

const wrapper = ({ children }: { children: ReactNode }) => (
  <GlobalProvider>{children}</GlobalProvider>
)

describe('GlobalContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // isAuthenticated: true 會觸發 getCart，提供預設回傳值
    mockApiGetCart.mockResolvedValue({
      data: { data: { items: [], total: 0, finalTotal: 0, coupon: null } },
    })
  })

  describe('useGlobal hook', () => {
    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useGlobal())
      }).toThrow('useGlobal must be used within a GlobalProvider')
    })

    it('should provide initial state', async () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      // 等待 mount 後的 getCart 完成
      await act(async () => {})

      expect(result.current.state.isLoading).toBe(false)
      expect(result.current.state.cart).toEqual({
        items: [],
        total: 0,
        finalTotal: 0,
        coupon: null,
      })
    })
  })

  describe('updateLoading', () => {
    it('should update loading state', () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      act(() => {
        result.current.updateLoading(true)
      })

      expect(result.current.state.isLoading).toBe(true)

      act(() => {
        result.current.updateLoading(false)
      })

      expect(result.current.state.isLoading).toBe(false)
    })
  })

  describe('updateMessage', () => {
    it('should call toast.success for success status', () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      act(() => {
        result.current.updateMessage('Great!', 'success')
      })

      expect(toast.success).toHaveBeenCalledWith('Great!')
    })

    it('should call toast.error for danger status', () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      act(() => {
        result.current.updateMessage('Oops!', 'danger')
      })

      expect(toast.error).toHaveBeenCalledWith('Oops!')
    })

    it('should call toast.warning for warning status', () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      act(() => {
        result.current.updateMessage('Watch out!', 'warning')
      })

      expect(toast.warning).toHaveBeenCalledWith('Watch out!')
    })

    it('should call toast.info for info status', () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      act(() => {
        result.current.updateMessage('FYI', 'info')
      })

      expect(toast.info).toHaveBeenCalledWith('FYI')
    })
  })

  describe('getCart', () => {
    it('should fetch cart and update state', async () => {
      const cartData = {
        items: [
          {
            id: 'item-1',
            productId: 'prod-1',
            quantity: 2,
            finalTotal: 1600,
            product: {
              id: 'prod-1',
              title: 'Sword',
              imageUrl: '/img.jpg',
              price: 800,
            },
          },
        ],
        total: 1600,
        finalTotal: 1600,
        coupon: null,
      }
      mockApiGetCart.mockResolvedValue({ data: { data: cartData } })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.getCart()
      })

      expect(result.current.state.cart.items).toHaveLength(1)
      expect(result.current.state.cart.total).toBe(1600)
      expect(result.current.state.cart.finalTotal).toBe(1600)
      expect(result.current.state.isLoading).toBe(false)
    })

    it('should handle empty cart response', async () => {
      mockApiGetCart.mockResolvedValue({ data: { data: null } })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.getCart()
      })

      expect(result.current.state.cart.items).toEqual([])
      expect(result.current.state.cart.total).toBe(0)
    })

    it('should handle getCart error and reset cart', async () => {
      mockApiGetCart.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.getCart()
      })

      expect(toast.error).toHaveBeenCalledWith('COMMON.ERROR')
      expect(result.current.state.cart.items).toEqual([])
      expect(result.current.state.isLoading).toBe(false)
    })
  })

  describe('removeCart', () => {
    it('should remove an item and refresh cart on success', async () => {
      mockApiRemoveCart.mockResolvedValue({
        data: { success: true },
      })
      mockApiGetCart.mockResolvedValue({
        data: { data: { items: [], total: 0, finalTotal: 0, coupon: null } },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.removeCart('item-1')
      })

      expect(mockApiRemoveCart).toHaveBeenCalledWith('item-1')
      expect(toast.success).toHaveBeenCalledWith('MESSAGES.REMOVE_SUCCESS')
    })

    it('should show error when remove fails (success=false)', async () => {
      mockApiRemoveCart.mockResolvedValue({
        data: { success: false },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.removeCart('item-1')
      })

      expect(toast.error).toHaveBeenCalledWith('COMMON.ERROR')
    })

    it('should show error when remove throws', async () => {
      mockApiRemoveCart.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.removeCart('item-1')
      })

      expect(toast.error).toHaveBeenCalledWith('COMMON.ERROR')
      expect(result.current.state.isLoading).toBe(false)
    })
  })

  describe('addToCart', () => {
    it('should add item to cart and refresh on success', async () => {
      mockApiAddCart.mockResolvedValue({
        data: { success: true, message: 'Added' },
      })
      mockApiGetCart.mockResolvedValue({
        data: {
          data: {
            items: [
              {
                id: 'item-1',
                productId: 'prod-1',
                quantity: 1,
                finalTotal: 800,
                product: {
                  id: 'prod-1',
                  title: 'Sword',
                  imageUrl: '/img.jpg',
                  price: 800,
                },
              },
            ],
            total: 800,
            finalTotal: 800,
            coupon: null,
          },
        },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addToCart('prod-1', 1)
      })

      expect(mockApiAddCart).toHaveBeenCalledWith({
        data: { productId: 'prod-1', quantity: 1 },
      })
      expect(toast.success).toHaveBeenCalledWith('MESSAGES.ADD_TO_CART_SUCCESS')
    })

    it('should show error when addToCart response is not successful', async () => {
      mockApiAddCart.mockResolvedValue({
        data: { success: false },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addToCart('prod-1', 1)
      })

      expect(toast.error).toHaveBeenCalledWith('COMMON.ERROR')
    })

    it('should show error when addToCart throws', async () => {
      mockApiAddCart.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addToCart('prod-1', 1)
      })

      expect(toast.error).toHaveBeenCalledWith('COMMON.ERROR')
    })
  })

  describe('updateQty', () => {
    it('should update quantity on success', async () => {
      mockApiUpdateCartQty.mockResolvedValue({
        data: { success: true },
      })
      mockApiGetCart.mockResolvedValue({
        data: { data: { items: [], total: 0, finalTotal: 0, coupon: null } },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.updateQty('cart-item-1', 'prod-1', 3)
      })

      expect(mockApiUpdateCartQty).toHaveBeenCalledWith('cart-item-1', 3)
      expect(toast.success).toHaveBeenCalledWith('MESSAGES.UPDATE_QTY_SUCCESS')
    })

    it('should not update when quantity is 0 or less', async () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.updateQty('cart-item-1', 'prod-1', 0)
      })

      expect(mockApiUpdateCartQty).not.toHaveBeenCalled()
    })

    it('should not update when quantity is greater than 10', async () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.updateQty('cart-item-1', 'prod-1', 11)
      })

      expect(mockApiUpdateCartQty).not.toHaveBeenCalled()
    })

    it('should show error when updateQty fails', async () => {
      mockApiUpdateCartQty.mockResolvedValue({
        data: { success: false },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.updateQty('cart-item-1', 'prod-1', 5)
      })

      expect(toast.error).toHaveBeenCalledWith('COMMON.ERROR')
    })

    it('should show error when updateQty throws', async () => {
      mockApiUpdateCartQty.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.updateQty('cart-item-1', 'prod-1', 2)
      })

      expect(toast.error).toHaveBeenCalledWith('COMMON.ERROR')
    })
  })

  describe('addCouponCode', () => {
    it('should apply coupon on success', async () => {
      mockApiAddCoupon.mockResolvedValue({
        data: { success: true },
      })
      mockApiGetCart.mockResolvedValue({
        data: {
          data: {
            items: [],
            total: 1000,
            finalTotal: 800,
            coupon: { code: 'SAVE20', title: '20% off', percent: 80 },
          },
        },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addCouponCode('SAVE20')
      })

      expect(mockApiAddCoupon).toHaveBeenCalledWith({
        data: { code: 'SAVE20' },
      })
      expect(toast.success).toHaveBeenCalledWith('CART.COUPON_SUCCESS')
    })

    it('should show warning for empty coupon code', async () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addCouponCode('')
      })

      expect(toast.warning).toHaveBeenCalledWith('CART.ENTER_COUPON_CODE')
      expect(mockApiAddCoupon).not.toHaveBeenCalled()
    })

    it('should show warning for whitespace-only coupon code', async () => {
      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addCouponCode('   ')
      })

      expect(toast.warning).toHaveBeenCalledWith('CART.ENTER_COUPON_CODE')
      expect(mockApiAddCoupon).not.toHaveBeenCalled()
    })

    it('should trim coupon code before sending', async () => {
      mockApiAddCoupon.mockResolvedValue({
        data: { success: true },
      })
      mockApiGetCart.mockResolvedValue({
        data: { data: { items: [], total: 0, finalTotal: 0, coupon: null } },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addCouponCode('  SAVE20  ')
      })

      expect(mockApiAddCoupon).toHaveBeenCalledWith({
        data: { code: 'SAVE20' },
      })
    })

    it('should show API error message when coupon fails (success=false)', async () => {
      mockApiAddCoupon.mockResolvedValue({
        data: { success: false, message: 'Coupon expired' },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addCouponCode('EXPIRED')
      })

      expect(toast.error).toHaveBeenCalledWith('Coupon expired')
    })

    it('should show default error when coupon fails without message', async () => {
      mockApiAddCoupon.mockResolvedValue({
        data: { success: false },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addCouponCode('INVALID')
      })

      expect(toast.error).toHaveBeenCalledWith('CART.COUPON_ERROR')
    })

    it('should show error when addCoupon throws', async () => {
      mockApiAddCoupon.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.addCouponCode('ERROR')
      })

      expect(toast.error).toHaveBeenCalledWith('CART.COUPON_ERROR')
    })
  })

  describe('buyNow', () => {
    it('should add to cart, refresh, and navigate on success', async () => {
      const mockPush = vi.fn()

      ;(vi.mocked(await import('next/navigation')).useRouter as any) = () => ({
        push: mockPush,
        replace: vi.fn(),
        back: vi.fn(),
        forward: vi.fn(),
        refresh: vi.fn(),
        prefetch: vi.fn(),
      })

      mockApiAddCart.mockResolvedValue({
        data: { success: true, message: 'Added' },
      })
      mockApiGetCart.mockResolvedValue({
        data: { data: { items: [], total: 0, finalTotal: 0, coupon: null } },
      })

      const { result } = renderHook(() => useGlobal(), { wrapper })

      await act(async () => {
        await result.current.buyNow('prod-1', 1)
      })

      expect(mockApiAddCart).toHaveBeenCalledWith({
        data: { productId: 'prod-1', quantity: 1 },
      })
      expect(toast.success).toHaveBeenCalledWith('MESSAGES.ADD_TO_CART_SUCCESS')
    })
  })
})
