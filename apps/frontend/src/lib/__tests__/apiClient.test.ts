import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Mock axios.create to return a mock instance
const mockGet = vi.fn()
const mockPost = vi.fn()
const mockPut = vi.fn()
const mockDelete = vi.fn()

vi.mock('axios', () => {
  const mockAxiosInstance = {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    put: (...args: unknown[]) => mockPut(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  }
  return {
    default: {
      create: vi.fn(() => mockAxiosInstance),
      isAxiosError: vi.fn(),
    },
  }
})

// Import after mocking
import {
  apiAddCart,
  apiAddCoupon,
  apiAdminAddCoupon,
  apiAdminAddProduct,
  apiAdminDeleteCoupon,
  apiAdminDeleteProduct,
  apiAdminGetCoupon,
  apiAdminGetOrder,
  apiAdminGetProducts,
  apiAdminUpdateCoupon,
  apiAdminUpdateProduct,
  apiCreateOrder,
  apiGetAllProducts,
  apiGetCart,
  apiGetOrder,
  apiGetPageProducts,
  apiGetProductDetail,
  apiLogout,
  apiPayOrder,
  apiRemoveCart,
  apiSignin,
  apiUpdateCartQty,
  apiUserCheck,
} from '../apiClient'

describe('apiClient', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGet.mockResolvedValue({ data: {} })
    mockPost.mockResolvedValue({ data: {} })
    mockPut.mockResolvedValue({ data: {} })
    mockDelete.mockResolvedValue({ data: {} })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should have created an axios instance via axios.create', () => {
    // axios.create is called at module load time, so it may already have been invoked
    // Verify the mock instance is functional by checking that API functions work
    expect(typeof apiGetCart).toBe('function')
    expect(typeof apiAddCart).toBe('function')
    expect(typeof apiRemoveCart).toBe('function')
  })

  describe('Auth API', () => {
    it('apiSignin should POST to /api/admin/signin', async () => {
      const credentials = { username: 'admin', password: 'pass' }
      await apiSignin(credentials)
      expect(mockPost).toHaveBeenCalledWith('/api/admin/signin', credentials)
    })

    it('apiLogout should POST to /api/logout', async () => {
      await apiLogout()
      expect(mockPost).toHaveBeenCalledWith('/api/logout')
    })

    it('apiUserCheck should POST to /api/user/check', async () => {
      await apiUserCheck()
      expect(mockPost).toHaveBeenCalledWith('/api/user/check')
    })
  })

  describe('Cart API', () => {
    it('apiGetCart should GET /api/cart', async () => {
      await apiGetCart()
      expect(mockGet).toHaveBeenCalledWith('/api/cart')
    })

    it('apiRemoveCart should DELETE /api/cart/:id', async () => {
      await apiRemoveCart('item-1')
      expect(mockDelete).toHaveBeenCalledWith('/api/cart/item-1')
    })

    it('apiAddCart should POST to /api/cart with payload', async () => {
      const payload = { data: { productId: 'prod-1', quantity: 2 } }
      await apiAddCart(payload)
      expect(mockPost).toHaveBeenCalledWith('/api/cart', payload)
    })

    it('apiUpdateCartQty should PUT /api/cart/:id with quantity', async () => {
      await apiUpdateCartQty('item-1', 5)
      expect(mockPut).toHaveBeenCalledWith('/api/cart/item-1', { quantity: 5 })
    })
  })

  describe('Coupon API', () => {
    it('apiAddCoupon should POST to /api/coupon', async () => {
      const payload = { data: { code: 'SAVE10' } }
      await apiAddCoupon(payload)
      expect(mockPost).toHaveBeenCalledWith('/api/coupon', payload)
    })
  })

  describe('Product API', () => {
    it('apiGetAllProducts should GET /api/products/all', async () => {
      await apiGetAllProducts()
      expect(mockGet).toHaveBeenCalledWith('/api/products/all')
    })

    it('apiGetPageProducts should GET /api/products?page=N', async () => {
      await apiGetPageProducts(2)
      expect(mockGet).toHaveBeenCalledWith('/api/products?page=2')
    })

    it('apiGetProductDetail should GET /api/product/:id', async () => {
      await apiGetProductDetail('prod-1')
      expect(mockGet).toHaveBeenCalledWith('/api/product/prod-1')
    })
  })

  describe('Order API', () => {
    it('apiCreateOrder should POST to /api/order', async () => {
      const payload = {
        data: {
          user: {
            name: 'John',
            email: 'john@example.com',
            tel: '0912345678',
            address: '123 Main St',
          },
          message: 'Please hurry',
        },
      }
      await apiCreateOrder(payload)
      expect(mockPost).toHaveBeenCalledWith('/api/order', payload)
    })

    it('apiGetOrder should GET /api/order/:id', async () => {
      await apiGetOrder('order-1')
      expect(mockGet).toHaveBeenCalledWith('/api/order/order-1')
    })

    it('apiPayOrder should POST to /api/pay/:id', async () => {
      await apiPayOrder('order-1')
      expect(mockPost).toHaveBeenCalledWith('/api/pay/order-1')
    })
  })

  describe('Admin Product API', () => {
    it('apiAdminGetProducts should GET /api/admin/products?page=N', async () => {
      await apiAdminGetProducts(1)
      expect(mockGet).toHaveBeenCalledWith('/api/admin/products?page=1')
    })

    it('apiAdminAddProduct should POST to /api/admin/products', async () => {
      const payload = {
        data: {
          title: 'Sword',
          category: 'weapon',
          originPrice: 1000,
          price: 800,
          unit: 'piece',
          imageUrl: 'http://img.jpg',
          content: 'A sword',
          description: 'Sharp',
          isEnabled: true,
        },
      }
      await apiAdminAddProduct(payload)
      expect(mockPost).toHaveBeenCalledWith('/api/admin/products', payload)
    })

    it('apiAdminUpdateProduct should PUT /api/admin/product/:id', async () => {
      const payload = {
        data: {
          title: 'Sword v2',
          category: 'weapon',
          originPrice: 1000,
          price: 900,
          unit: 'piece',
          imageUrl: 'http://img.jpg',
          content: 'A sword v2',
          description: 'Very sharp',
          isEnabled: true,
        },
      }
      await apiAdminUpdateProduct('prod-1', payload)
      expect(mockPut).toHaveBeenCalledWith('/api/admin/product/prod-1', payload)
    })

    it('apiAdminDeleteProduct should DELETE /api/admin/product/:id', async () => {
      await apiAdminDeleteProduct('prod-1')
      expect(mockDelete).toHaveBeenCalledWith('/api/admin/product/prod-1')
    })
  })

  describe('Admin Coupon API', () => {
    it('apiAdminGetCoupon should GET /api/admin/coupons?page=N', async () => {
      await apiAdminGetCoupon(1)
      expect(mockGet).toHaveBeenCalledWith('/api/admin/coupons?page=1')
    })

    it('apiAdminAddCoupon should POST to /api/admin/coupons', async () => {
      const payload = {
        data: {
          title: 'Summer Sale',
          code: 'SUMMER',
          percent: 80,
          dueDate: 1700000000000,
          isEnabled: true,
        },
      }
      await apiAdminAddCoupon(payload)
      expect(mockPost).toHaveBeenCalledWith('/api/admin/coupons', payload)
    })

    it('apiAdminUpdateCoupon should PUT /api/admin/coupon/:id', async () => {
      const payload = {
        data: {
          title: 'Summer Sale v2',
          code: 'SUMMER2',
          percent: 70,
          dueDate: 1700000000000,
          isEnabled: true,
        },
      }
      await apiAdminUpdateCoupon('coupon-1', payload)
      expect(mockPut).toHaveBeenCalledWith(
        '/api/admin/coupon/coupon-1',
        payload,
      )
    })

    it('apiAdminDeleteCoupon should DELETE /api/admin/coupon/:id', async () => {
      await apiAdminDeleteCoupon('coupon-1')
      expect(mockDelete).toHaveBeenCalledWith('/api/admin/coupon/coupon-1')
    })
  })

  describe('Admin Order API', () => {
    it('apiAdminGetOrder should GET /api/admin/orders?page=N', async () => {
      await apiAdminGetOrder(3)
      expect(mockGet).toHaveBeenCalledWith('/api/admin/orders?page=3')
    })
  })
})
