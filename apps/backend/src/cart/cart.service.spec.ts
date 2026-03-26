import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException, BadRequestException } from '@nestjs/common'
import { CartService } from './cart.service'
import { PrismaService } from '../prisma/prisma.service'
import { CouponsService } from '../coupons/coupons.service'

describe('CartService', () => {
  let service: CartService
  let prisma: Record<string, any>
  let couponsService: { validate: jest.Mock }

  const userId = 'user-1'

  const mockProduct = {
    id: 'product-1',
    title: 'Maple Staff',
    price: 800,
    imageUrl: 'https://example.com/staff.png',
    isEnabled: true,
  }

  const mockProduct2 = {
    id: 'product-2',
    title: 'Red Potion',
    price: 50,
    imageUrl: 'https://example.com/potion.png',
    isEnabled: true,
  }

  const mockCoupon = {
    id: 'coupon-1',
    code: 'SAVE20',
    title: '20% Off',
    percent: 80,
    dueDate: new Date('2027-12-31'),
    isEnabled: true,
  }

  const mockCartItem = {
    id: 'cart-item-1',
    cartId: 'cart-1',
    productId: 'product-1',
    quantity: 2,
    product: mockProduct,
  }

  const mockEmptyCart = {
    id: 'cart-1',
    userId,
    couponId: null,
    items: [],
    coupon: null,
  }

  const mockCartWithItems = {
    id: 'cart-1',
    userId,
    couponId: null,
    items: [mockCartItem],
    coupon: null,
  }

  const mockCartWithCoupon = {
    id: 'cart-1',
    userId,
    couponId: 'coupon-1',
    items: [mockCartItem],
    coupon: mockCoupon,
  }

  beforeEach(async () => {
    prisma = {
      cart: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      cartItem: {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      product: {
        findUnique: jest.fn(),
      },
    }

    couponsService = {
      validate: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        { provide: PrismaService, useValue: prisma },
        { provide: CouponsService, useValue: couponsService },
      ],
    }).compile()

    service = module.get<CartService>(CartService)
  })

  describe('getCart', () => {
    it('should return formatted cart with items and calculated totals', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCartWithItems)

      const result = await service.getCart(userId)

      expect(result).toEqual({
        id: 'cart-1',
        items: [
          {
            id: 'cart-item-1',
            productId: 'product-1',
            quantity: 2,
            product: {
              id: 'product-1',
              title: 'Maple Staff',
              price: 800,
              imageUrl: 'https://example.com/staff.png',
            },
            finalTotal: 1600, // 800 * 2
          },
        ],
        total: 1600,
        finalTotal: 1600,
        coupon: null,
      })
    })

    it('should create cart if none exists', async () => {
      prisma.cart.findUnique.mockResolvedValueOnce(null) // getOrCreateCart: no cart
      prisma.cart.create.mockResolvedValueOnce(mockEmptyCart) // creates new
      // Second call from getCart (after getOrCreateCart returns the created cart):
      // The service calls getOrCreateCart which returns the created cart directly

      const result = await service.getCart(userId)

      expect(prisma.cart.create).toHaveBeenCalledWith({
        data: { userId },
        include: {
          items: { include: { product: true } },
          coupon: true,
        },
      })
      expect(result.items).toEqual([])
      expect(result.total).toBe(0)
      expect(result.finalTotal).toBe(0)
    })

    it('should apply coupon discount to finalTotal', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCartWithCoupon)

      const result = await service.getCart(userId)

      // total = 800 * 2 = 1600, coupon percent = 80, finalTotal = Math.round(1600 * 80/100) = 1280
      expect(result.total).toBe(1600)
      expect(result.finalTotal).toBe(1280)
      expect(result.coupon).toEqual({
        code: 'SAVE20',
        title: '20% Off',
        percent: 80,
      })
    })

    it('should return empty cart data when cart has no items', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockEmptyCart)

      const result = await service.getCart(userId)

      expect(result.items).toEqual([])
      expect(result.total).toBe(0)
      expect(result.finalTotal).toBe(0)
    })

    it('should handle product with null price gracefully', async () => {
      const cartWithNullPriceProduct = {
        ...mockCartWithItems,
        items: [
          {
            ...mockCartItem,
            product: { ...mockProduct, price: null },
          },
        ],
      }
      prisma.cart.findUnique.mockResolvedValue(cartWithNullPriceProduct)

      const result = await service.getCart(userId)

      expect(result.total).toBe(0)
      expect(result.items[0].finalTotal).toBe(0)
    })

    it('should calculate total for multiple items', async () => {
      const cartWithMultipleItems = {
        ...mockCartWithItems,
        items: [
          mockCartItem, // 800 * 2 = 1600
          {
            id: 'cart-item-2',
            cartId: 'cart-1',
            productId: 'product-2',
            quantity: 3,
            product: mockProduct2,
          }, // 50 * 3 = 150
        ],
      }
      prisma.cart.findUnique.mockResolvedValue(cartWithMultipleItems)

      const result = await service.getCart(userId)

      expect(result.total).toBe(1750) // 1600 + 150
      expect(result.finalTotal).toBe(1750)
      expect(result.items).toHaveLength(2)
    })
  })

  describe('applyCoupon', () => {
    it('should validate and apply coupon to cart', async () => {
      couponsService.validate.mockResolvedValue({
        id: 'coupon-1',
        code: 'SAVE20',
        title: '20% Off',
        percent: 80,
      })
      // getOrCreateCart for applyCoupon
      prisma.cart.findUnique.mockResolvedValueOnce(mockCartWithItems)
      prisma.cart.update.mockResolvedValue({})
      // getCart call at the end
      prisma.cart.findUnique.mockResolvedValueOnce(mockCartWithCoupon)

      const result = await service.applyCoupon(userId, 'save20')

      expect(couponsService.validate).toHaveBeenCalledWith('save20')
      expect(prisma.cart.update).toHaveBeenCalledWith({
        where: { id: 'cart-1' },
        data: { couponId: 'coupon-1' },
      })
      expect(result.coupon).toBeDefined()
    })

    it('should propagate error when coupon is invalid', async () => {
      couponsService.validate.mockRejectedValue(
        new NotFoundException('優惠券不存在'),
      )

      await expect(service.applyCoupon(userId, 'INVALID')).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('removeCoupon', () => {
    it('should remove coupon from cart', async () => {
      prisma.cart.findUnique.mockResolvedValueOnce(mockCartWithCoupon)
      prisma.cart.update.mockResolvedValue({})
      prisma.cart.findUnique.mockResolvedValueOnce(mockCartWithItems)

      const result = await service.removeCoupon(userId)

      expect(prisma.cart.update).toHaveBeenCalledWith({
        where: { id: 'cart-1' },
        data: { couponId: null },
      })
      expect(result.coupon).toBeNull()
    })
  })

  describe('addItem', () => {
    it('should add a new item to the cart', async () => {
      prisma.product.findUnique.mockResolvedValue(mockProduct)
      prisma.cart.findUnique.mockResolvedValueOnce(mockEmptyCart) // getOrCreateCart
      prisma.cartItem.create.mockResolvedValue({})
      // getCart at the end
      prisma.cart.findUnique.mockResolvedValueOnce({
        ...mockCartWithItems,
        items: [{ ...mockCartItem, quantity: 1 }],
      })

      const result = await service.addItem(userId, 'product-1', 1)

      expect(prisma.cartItem.create).toHaveBeenCalledWith({
        data: {
          cartId: 'cart-1',
          productId: 'product-1',
          quantity: 1,
        },
      })
      expect(result.items).toHaveLength(1)
    })

    it('should update quantity when product already exists in cart', async () => {
      prisma.product.findUnique.mockResolvedValue(mockProduct)
      prisma.cart.findUnique.mockResolvedValueOnce(mockCartWithItems) // existing item with qty 2
      prisma.cartItem.update.mockResolvedValue({})
      prisma.cart.findUnique.mockResolvedValueOnce({
        ...mockCartWithItems,
        items: [{ ...mockCartItem, quantity: 5 }],
      })

      const result = await service.addItem(userId, 'product-1', 3)

      expect(prisma.cartItem.update).toHaveBeenCalledWith({
        where: { id: 'cart-item-1' },
        data: { quantity: 5 }, // 2 + 3
      })
      expect(result.items[0].quantity).toBe(5)
    })

    it('should throw NotFoundException when product does not exist', async () => {
      prisma.product.findUnique.mockResolvedValue(null)

      await expect(service.addItem(userId, 'non-existent', 1)).rejects.toThrow(
        NotFoundException,
      )
    })

    it('should throw NotFoundException when product is disabled', async () => {
      prisma.product.findUnique.mockResolvedValue({
        ...mockProduct,
        isEnabled: false,
      })

      await expect(service.addItem(userId, 'product-1', 1)).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('updateItem', () => {
    it('should update the quantity of an existing cart item', async () => {
      prisma.cart.findUnique.mockResolvedValueOnce(mockCartWithItems)
      prisma.cartItem.update.mockResolvedValue({})
      prisma.cart.findUnique.mockResolvedValueOnce({
        ...mockCartWithItems,
        items: [{ ...mockCartItem, quantity: 5 }],
      })

      const result = await service.updateItem(userId, 'cart-item-1', 5)

      expect(prisma.cartItem.update).toHaveBeenCalledWith({
        where: { id: 'cart-item-1' },
        data: { quantity: 5 },
      })
      expect(result.items[0].quantity).toBe(5)
    })

    it('should throw NotFoundException when cart item does not exist', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCartWithItems)

      await expect(
        service.updateItem(userId, 'non-existent-item', 3),
      ).rejects.toThrow(NotFoundException)
    })

    it('should throw BadRequestException when quantity is less than 1', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCartWithItems)

      await expect(
        service.updateItem(userId, 'cart-item-1', 0),
      ).rejects.toThrow(BadRequestException)
    })

    it('should throw BadRequestException for negative quantity', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCartWithItems)

      await expect(
        service.updateItem(userId, 'cart-item-1', -1),
      ).rejects.toThrow(BadRequestException)
    })
  })

  describe('removeItem', () => {
    it('should remove an item from the cart', async () => {
      prisma.cart.findUnique.mockResolvedValueOnce(mockCartWithItems)
      prisma.cartItem.delete.mockResolvedValue({})
      prisma.cart.findUnique.mockResolvedValueOnce(mockEmptyCart)

      const result = await service.removeItem(userId, 'cart-item-1')

      expect(prisma.cartItem.delete).toHaveBeenCalledWith({
        where: { id: 'cart-item-1' },
      })
      expect(result.items).toEqual([])
    })

    it('should throw NotFoundException when item does not exist in cart', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCartWithItems)

      await expect(
        service.removeItem(userId, 'non-existent-item'),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('clearCart', () => {
    it('should delete all items and remove coupon from cart', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCartWithCoupon)
      prisma.cartItem.deleteMany.mockResolvedValue({ count: 1 })
      prisma.cart.update.mockResolvedValue({})

      const result = await service.clearCart(userId)

      expect(prisma.cartItem.deleteMany).toHaveBeenCalledWith({
        where: { cartId: 'cart-1' },
      })
      expect(prisma.cart.update).toHaveBeenCalledWith({
        where: { id: 'cart-1' },
        data: { couponId: null },
      })
      expect(result).toEqual({ message: '購物車已清空' })
    })

    it('should succeed even when cart is already empty', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockEmptyCart)
      prisma.cartItem.deleteMany.mockResolvedValue({ count: 0 })
      prisma.cart.update.mockResolvedValue({})

      const result = await service.clearCart(userId)

      expect(result).toEqual({ message: '購物車已清空' })
    })
  })
})
