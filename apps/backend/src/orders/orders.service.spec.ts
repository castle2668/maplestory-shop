import { Test, TestingModule } from '@nestjs/testing'
import { ConfigService } from '@nestjs/config'
import { NotFoundException, BadRequestException } from '@nestjs/common'
import { OrdersService } from './orders.service'
import { PrismaService } from '../prisma/prisma.service'
import { StripeService } from '../stripe/stripe.service'

describe('OrdersService', () => {
  let service: OrdersService
  let prisma: Record<string, any>

  const userId = 'user-1'

  const mockProduct = {
    id: 'product-1',
    title: 'Maple Staff',
    price: 800,
    imageUrl: 'https://example.com/staff.png',
    isEnabled: true,
  }

  const mockCartItem = {
    id: 'cart-item-1',
    cartId: 'cart-1',
    productId: 'product-1',
    quantity: 2,
    product: mockProduct,
  }

  const mockCart = {
    id: 'cart-1',
    userId,
    couponId: null,
    items: [mockCartItem],
  }

  const mockCoupon = {
    id: 'coupon-1',
    code: 'SAVE20',
    title: '20% Off',
    percent: 80,
    dueDate: new Date('2027-12-31'),
    isEnabled: true,
  }

  const mockOrder = {
    id: 'order-1',
    userId,
    total: 1600,
    finalTotal: 1600,
    couponId: null,
    status: 'PENDING',
    isPaid: false,
    paidAt: null,
    message: null,
    recipientName: 'John',
    recipientPhone: '0912345678',
    recipientAddress: '123 Maple St',
    recipientEmail: 'john@example.com',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01'),
    items: [
      {
        id: 'order-item-1',
        orderId: 'order-1',
        productId: 'product-1',
        quantity: 2,
        price: 800,
        product: mockProduct,
      },
    ],
    coupon: null,
    user: { id: userId, email: 'test@example.com', name: 'Test User' },
  }

  const createOrderData = {
    recipientName: 'John',
    recipientPhone: '0912345678',
    recipientAddress: '123 Maple St',
    recipientEmail: 'john@example.com',
    message: 'Please deliver quickly',
  }

  beforeEach(async () => {
    prisma = {
      cart: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      order: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      coupon: {
        findUnique: jest.fn(),
      },
      cartItem: {
        deleteMany: jest.fn(),
      },
      $transaction: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: StripeService,
          useValue: {
            createCheckoutSession: jest.fn(),
            retrieveSession: jest.fn(),
            constructWebhookEvent: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('http://localhost:3000') },
        },
      ],
    }).compile()

    service = module.get<OrdersService>(OrdersService)
  })

  describe('create', () => {
    it('should create an order from cart items without coupon', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.$transaction.mockImplementation(async cb => {
        const tx = {
          order: { create: jest.fn().mockResolvedValue(mockOrder) },
          cartItem: { deleteMany: jest.fn().mockResolvedValue({}) },
          cart: { update: jest.fn().mockResolvedValue({}) },
        }
        return cb(tx)
      })

      const result = await service.create(userId, createOrderData)

      expect(prisma.cart.findUnique).toHaveBeenCalledWith({
        where: { userId },
        include: { items: { include: { product: true } } },
      })
      expect(result).toEqual(mockOrder)
    })

    it('should calculate total correctly from cart items', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.$transaction.mockImplementation(async cb => {
        const tx = {
          order: {
            create: jest.fn().mockImplementation(args => {
              expect(args.data.total).toBe(1600) // 800 * 2
              expect(args.data.finalTotal).toBe(1600)
              return mockOrder
            }),
          },
          cartItem: { deleteMany: jest.fn().mockResolvedValue({}) },
          cart: { update: jest.fn().mockResolvedValue({}) },
        }
        return cb(tx)
      })

      await service.create(userId, createOrderData)
    })

    it('should apply coupon discount when valid coupon code is provided', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)

      const orderWithCoupon = {
        ...mockOrder,
        couponId: 'coupon-1',
        finalTotal: 1280, // Math.floor(1600 * 80/100)
      }

      prisma.$transaction.mockImplementation(async cb => {
        const tx = {
          order: {
            create: jest.fn().mockImplementation(args => {
              expect(args.data.couponId).toBe('coupon-1')
              expect(args.data.finalTotal).toBe(1280)
              return orderWithCoupon
            }),
          },
          cartItem: { deleteMany: jest.fn().mockResolvedValue({}) },
          cart: { update: jest.fn().mockResolvedValue({}) },
        }
        return cb(tx)
      })

      const result = await service.create(userId, {
        ...createOrderData,
        couponCode: 'SAVE20',
      })

      expect(prisma.coupon.findUnique).toHaveBeenCalledWith({
        where: { code: 'SAVE20' },
      })
      expect(result.finalTotal).toBe(1280)
    })

    it('should throw BadRequestException when cart is empty', async () => {
      prisma.cart.findUnique.mockResolvedValue({ ...mockCart, items: [] })

      await expect(service.create(userId, createOrderData)).rejects.toThrow(
        BadRequestException,
      )
    })

    it('should throw BadRequestException when cart does not exist', async () => {
      prisma.cart.findUnique.mockResolvedValue(null)

      await expect(service.create(userId, createOrderData)).rejects.toThrow(
        BadRequestException,
      )
    })

    it('should throw BadRequestException when coupon is disabled', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.coupon.findUnique.mockResolvedValue({
        ...mockCoupon,
        isEnabled: false,
      })

      await expect(
        service.create(userId, {
          ...createOrderData,
          couponCode: 'SAVE20',
        }),
      ).rejects.toThrow(BadRequestException)
    })

    it('should throw BadRequestException when coupon is expired', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.coupon.findUnique.mockResolvedValue({
        ...mockCoupon,
        dueDate: new Date('2020-01-01'),
      })

      await expect(
        service.create(userId, {
          ...createOrderData,
          couponCode: 'SAVE20',
        }),
      ).rejects.toThrow(BadRequestException)
    })

    it('should throw BadRequestException when coupon code does not exist', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.coupon.findUnique.mockResolvedValue(null)

      await expect(
        service.create(userId, {
          ...createOrderData,
          couponCode: 'NONEXISTENT',
        }),
      ).rejects.toThrow(BadRequestException)
    })

    it('should convert coupon code to uppercase before looking up', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)
      prisma.$transaction.mockImplementation(async cb => {
        const tx = {
          order: { create: jest.fn().mockResolvedValue(mockOrder) },
          cartItem: { deleteMany: jest.fn().mockResolvedValue({}) },
          cart: { update: jest.fn().mockResolvedValue({}) },
        }
        return cb(tx)
      })

      await service.create(userId, {
        ...createOrderData,
        couponCode: 'save20',
      })

      expect(prisma.coupon.findUnique).toHaveBeenCalledWith({
        where: { code: 'SAVE20' },
      })
    })

    it('should clear cart items and coupon in transaction', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.$transaction.mockImplementation(async cb => {
        const tx = {
          order: { create: jest.fn().mockResolvedValue(mockOrder) },
          cartItem: { deleteMany: jest.fn().mockResolvedValue({}) },
          cart: { update: jest.fn().mockResolvedValue({}) },
        }
        const result = await cb(tx)
        expect(tx.cartItem.deleteMany).toHaveBeenCalledWith({
          where: { cartId: 'cart-1' },
        })
        expect(tx.cart.update).toHaveBeenCalledWith({
          where: { id: 'cart-1' },
          data: { couponId: null },
        })
        return result
      })

      await service.create(userId, createOrderData)
    })

    it('should create order items as price snapshots', async () => {
      prisma.cart.findUnique.mockResolvedValue(mockCart)
      prisma.$transaction.mockImplementation(async cb => {
        const tx = {
          order: {
            create: jest.fn().mockImplementation(args => {
              expect(args.data.items.create).toEqual([
                {
                  productId: 'product-1',
                  quantity: 2,
                  price: 800,
                },
              ])
              return mockOrder
            }),
          },
          cartItem: { deleteMany: jest.fn().mockResolvedValue({}) },
          cart: { update: jest.fn().mockResolvedValue({}) },
        }
        return cb(tx)
      })

      await service.create(userId, createOrderData)
    })

    it('should handle product with null price in cart', async () => {
      const cartWithNullPrice = {
        ...mockCart,
        items: [{ ...mockCartItem, product: { ...mockProduct, price: null } }],
      }
      prisma.cart.findUnique.mockResolvedValue(cartWithNullPrice)
      prisma.$transaction.mockImplementation(async cb => {
        const tx = {
          order: {
            create: jest.fn().mockImplementation(args => {
              expect(args.data.total).toBe(0)
              expect(args.data.items.create[0].price).toBe(0)
              return { ...mockOrder, total: 0, finalTotal: 0 }
            }),
          },
          cartItem: { deleteMany: jest.fn().mockResolvedValue({}) },
          cart: { update: jest.fn().mockResolvedValue({}) },
        }
        return cb(tx)
      })

      await service.create(userId, createOrderData)
    })
  })

  describe('findByUser', () => {
    it('should return all orders for a user ordered by createdAt desc', async () => {
      const orders = [mockOrder]
      prisma.order.findMany.mockResolvedValue(orders)

      const result = await service.findByUser(userId)

      expect(prisma.order.findMany).toHaveBeenCalledWith({
        where: { userId },
        include: {
          items: { include: { product: true } },
          coupon: true,
        },
        orderBy: { createdAt: 'desc' },
      })
      expect(result).toEqual(orders)
    })

    it('should return empty array when user has no orders', async () => {
      prisma.order.findMany.mockResolvedValue([])

      const result = await service.findByUser(userId)

      expect(result).toEqual([])
    })
  })

  describe('findOne', () => {
    it('should return an order for the owning user', async () => {
      prisma.order.findUnique.mockResolvedValue(mockOrder)

      const result = await service.findOne(userId, 'order-1')

      expect(prisma.order.findUnique).toHaveBeenCalledWith({
        where: { id: 'order-1' },
        include: {
          items: { include: { product: true } },
          coupon: true,
          user: { select: { id: true, email: true, name: true } },
        },
      })
      expect(result).toEqual(mockOrder)
    })

    it('should throw NotFoundException when order does not exist', async () => {
      prisma.order.findUnique.mockResolvedValue(null)

      await expect(service.findOne(userId, 'non-existent')).rejects.toThrow(
        NotFoundException,
      )
    })

    it('should throw NotFoundException when non-admin user tries to access another user order', async () => {
      const otherUserOrder = { ...mockOrder, userId: 'other-user' }
      prisma.order.findUnique.mockResolvedValue(otherUserOrder)

      await expect(service.findOne(userId, 'order-1', false)).rejects.toThrow(
        NotFoundException,
      )
    })

    it('should allow admin to access any user order', async () => {
      const otherUserOrder = { ...mockOrder, userId: 'other-user' }
      prisma.order.findUnique.mockResolvedValue(otherUserOrder)

      const result = await service.findOne(userId, 'order-1', true)

      expect(result).toEqual(otherUserOrder)
    })

    it('should allow user to access their own order without isAdmin flag', async () => {
      prisma.order.findUnique.mockResolvedValue(mockOrder)

      const result = await service.findOne(userId, 'order-1')

      expect(result).toEqual(mockOrder)
    })
  })

  describe('findAll', () => {
    it('should return all orders with related data', async () => {
      const orders = [mockOrder]
      prisma.order.findMany.mockResolvedValue(orders)

      const result = await service.findAll()

      expect(prisma.order.findMany).toHaveBeenCalledWith({
        include: {
          items: { include: { product: true } },
          coupon: true,
          user: { select: { id: true, email: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      })
      expect(result).toEqual(orders)
    })

    it('should return empty array when no orders exist', async () => {
      prisma.order.findMany.mockResolvedValue([])

      const result = await service.findAll()

      expect(result).toEqual([])
    })
  })

  describe('markAsPaid', () => {
    it('should mark an order as paid with current timestamp', async () => {
      prisma.order.findUnique.mockResolvedValue(mockOrder)
      const paidOrder = {
        ...mockOrder,
        status: 'PAID',
        paidAt: new Date(),
      }
      prisma.order.update.mockResolvedValue(paidOrder)

      const result = await service.markAsPaid('order-1')

      expect(prisma.order.findUnique).toHaveBeenCalledWith({
        where: { id: 'order-1' },
      })
      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { id: 'order-1', status: 'PENDING' },
        data: { status: 'PAID', paidAt: expect.any(Date) },
      })
      expect(result.status).toBe('PAID')
      expect(result.paidAt).toBeInstanceOf(Date)
    })

    it('should throw NotFoundException when order does not exist', async () => {
      prisma.order.findUnique.mockResolvedValue(null)

      await expect(service.markAsPaid('non-existent')).rejects.toThrow(
        NotFoundException,
      )
    })
  })
})
