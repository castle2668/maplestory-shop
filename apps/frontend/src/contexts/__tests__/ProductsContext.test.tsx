import { act, renderHook } from '@testing-library/react'
import { ReactNode } from 'react'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mock dependencies
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}))

const mockUpdateLoading = vi.fn()

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => ({
    updateLoading: mockUpdateLoading,
  }),
}))

const mockApiGetAllProducts = vi.fn()
const mockApiGetPageProducts = vi.fn()

vi.mock('@/lib/apiClient', () => ({
  apiGetAllProducts: (...args: unknown[]) => mockApiGetAllProducts(...args),
  apiGetPageProducts: (...args: unknown[]) => mockApiGetPageProducts(...args),
}))

import ProductsProvider, { useProducts } from '../ProductsContext'

const wrapper = ({ children }: { children: ReactNode }) => (
  <ProductsProvider>{children}</ProductsProvider>
)

describe('ProductsContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useProducts hook', () => {
    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useProducts())
      }).toThrow('useProducts must be used within a ProductsProvider')
    })

    it('should provide initial state', () => {
      const { result } = renderHook(() => useProducts(), { wrapper })

      expect(result.current.state.products).toEqual([])
      expect(result.current.state.pagination).toBeNull()
      expect(result.current.state.allProducts).toEqual([])
    })
  })

  describe('getProducts', () => {
    it('should fetch all products and update state', async () => {
      const mockProducts = [
        {
          id: 'prod-1',
          title: 'Maple Sword',
          category: 'weapon',
          price: 800,
          originPrice: 1000,
          imageUrl: '/sword.jpg',
          description: 'A sharp sword',
          content: null,
          isEnabled: true,
        },
        {
          id: 'prod-2',
          title: 'Maple Shield',
          category: 'armor',
          price: 600,
          originPrice: 800,
          imageUrl: '/shield.jpg',
          description: 'A sturdy shield',
          content: null,
          isEnabled: true,
        },
      ]
      mockApiGetAllProducts.mockResolvedValue({
        data: { products: mockProducts },
      })

      const { result } = renderHook(() => useProducts(), { wrapper })

      await act(async () => {
        await result.current.getProducts()
      })

      expect(mockUpdateLoading).toHaveBeenCalledWith(true)
      expect(mockUpdateLoading).toHaveBeenCalledWith(false)
      expect(result.current.state.products).toHaveLength(2)
      expect(result.current.state.products[0].title).toBe('Maple Sword')
    })

    it('should handle empty products response', async () => {
      mockApiGetAllProducts.mockResolvedValue({
        data: { products: undefined },
      })

      const { result } = renderHook(() => useProducts(), { wrapper })

      await act(async () => {
        await result.current.getProducts()
      })

      expect(result.current.state.products).toEqual([])
    })

    it('should handle getProducts error', async () => {
      mockApiGetAllProducts.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useProducts(), { wrapper })

      await act(async () => {
        await result.current.getProducts()
      })

      expect(toast.error).toHaveBeenCalledWith('Failed to load products')
      expect(result.current.state.products).toEqual([])
      expect(mockUpdateLoading).toHaveBeenCalledWith(false)
    })
  })

  describe('getAllProducts', () => {
    it('should fetch paginated products and update state', async () => {
      const mockProducts = [
        {
          id: 'prod-1',
          title: 'Maple Sword',
          category: 'weapon',
          price: 800,
          originPrice: 1000,
          imageUrl: '/sword.jpg',
          description: 'A sharp sword',
          content: null,
          isEnabled: true,
        },
      ]
      const mockPagination = {
        total: 10,
        page: 1,
        totalPages: 2,
      }
      mockApiGetPageProducts.mockResolvedValue({
        data: { products: mockProducts, pagination: mockPagination },
      })

      const { result } = renderHook(() => useProducts(), { wrapper })

      await act(async () => {
        await result.current.getAllProducts(1)
      })

      expect(mockApiGetPageProducts).toHaveBeenCalledWith(1)
      expect(result.current.state.allProducts).toHaveLength(1)
      expect(result.current.state.pagination).toEqual(mockPagination)
    })

    it('should default to page 1 when no page is provided', async () => {
      mockApiGetPageProducts.mockResolvedValue({
        data: { products: [], pagination: null },
      })

      const { result } = renderHook(() => useProducts(), { wrapper })

      await act(async () => {
        await result.current.getAllProducts()
      })

      expect(mockApiGetPageProducts).toHaveBeenCalledWith(1)
    })

    it('should handle empty data response gracefully', async () => {
      mockApiGetPageProducts.mockResolvedValue({
        data: { products: undefined, pagination: undefined },
      })

      const { result } = renderHook(() => useProducts(), { wrapper })

      await act(async () => {
        await result.current.getAllProducts(2)
      })

      expect(result.current.state.allProducts).toEqual([])
      expect(result.current.state.pagination).toBeNull()
    })

    it('should handle getAllProducts error', async () => {
      mockApiGetPageProducts.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useProducts(), { wrapper })

      await act(async () => {
        await result.current.getAllProducts(1)
      })

      expect(toast.error).toHaveBeenCalledWith('Failed to load products')
      expect(result.current.state.allProducts).toEqual([])
      expect(result.current.state.pagination).toBeNull()
      expect(mockUpdateLoading).toHaveBeenCalledWith(false)
    })

    it('should set loading state correctly during fetch', async () => {
      mockApiGetPageProducts.mockResolvedValue({
        data: { products: [], pagination: null },
      })

      const { result } = renderHook(() => useProducts(), { wrapper })

      await act(async () => {
        await result.current.getAllProducts()
      })

      // First call should be true (loading start), last call should be false (loading end)
      const calls = mockUpdateLoading.mock.calls
      expect(calls[0][0]).toBe(true)
      expect(calls[calls.length - 1][0]).toBe(false)
    })
  })
})
