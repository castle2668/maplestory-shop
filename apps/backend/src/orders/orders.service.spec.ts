import { Test, TestingModule } from '@nestjs/testing'
import { ConfigService } from '@nestjs/config'
import { NotFoundException, BadRequestException } from '@nestjs/common'
import { OrdersService } from './orders.service'
import { PrismaService } from '../prisma/prisma.service'
import { StripeService } from '../stripe/stripe.service'

describe('OrdersService', () => {
  let service: OrdersService
  let prisma: Record<string, any>
  let stripe: Record<string, any>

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
    stripe = module.get(StripeService)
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

  describe('createCheckoutSession', () => {
    const pendingOrder = { ...mockOrder, stripeSessionId: null }

    it('should create a new Stripe session and persist its id', async () => {
      prisma.order.findUnique.mockResolvedValue(pendingOrder)
      stripe.createCheckoutSession.mockResolvedValue({
        id: 'sess_new',
        url: 'https://checkout.stripe.com/sess_new',
      })
      prisma.order.update.mockResolvedValue({
        ...pendingOrder,
        stripeSessionId: 'sess_new',
      })

      const result = await service.createCheckoutSession(userId, 'order-1')

      // 金額傳的是 finalTotal（×100 由 StripeService 內部處理），收件 email、跳轉網址正確
      expect(stripe.createCheckoutSession).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: 'order-1',
          totalAmount: 1600,
          customerEmail: 'john@example.com',
          successUrl: expect.stringContaining('payment=success'),
          cancelUrl: expect.stringContaining('payment=cancelled'),
        }),
      )
      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { id: 'order-1' },
        data: { stripeSessionId: 'sess_new' },
      })
      expect(result.checkoutUrl).toBe('https://checkout.stripe.com/sess_new')
    })

    it('should reuse an existing open session without creating a new one', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        stripeSessionId: 'sess_open',
      })
      stripe.retrieveSession.mockResolvedValue({
        status: 'open',
        url: 'https://checkout.stripe.com/sess_open',
      })

      const result = await service.createCheckoutSession(userId, 'order-1')

      expect(stripe.retrieveSession).toHaveBeenCalledWith('sess_open')
      expect(stripe.createCheckoutSession).not.toHaveBeenCalled()
      expect(prisma.order.update).not.toHaveBeenCalled()
      expect(result.checkoutUrl).toBe('https://checkout.stripe.com/sess_open')
    })

    it('should create a new session when the existing one is no longer open', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        stripeSessionId: 'sess_expired',
      })
      stripe.retrieveSession.mockResolvedValue({ status: 'expired', url: null })
      stripe.createCheckoutSession.mockResolvedValue({
        id: 'sess_fresh',
        url: 'https://checkout.stripe.com/sess_fresh',
      })
      prisma.order.update.mockResolvedValue({})

      const result = await service.createCheckoutSession(userId, 'order-1')

      expect(stripe.createCheckoutSession).toHaveBeenCalled()
      expect(result.checkoutUrl).toBe('https://checkout.stripe.com/sess_fresh')
    })

    it('should throw NotFoundException when order does not exist', async () => {
      prisma.order.findUnique.mockResolvedValue(null)

      await expect(
        service.createCheckoutSession(userId, 'non-existent'),
      ).rejects.toThrow(NotFoundException)
      expect(stripe.createCheckoutSession).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException when order belongs to another user', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...pendingOrder,
        userId: 'someone-else',
      })

      await expect(
        service.createCheckoutSession(userId, 'order-1'),
      ).rejects.toThrow(NotFoundException)
      expect(stripe.createCheckoutSession).not.toHaveBeenCalled()
    })

    it('should throw BadRequestException when order is not PENDING', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        status: 'PAID',
      })

      await expect(
        service.createCheckoutSession(userId, 'order-1'),
      ).rejects.toThrow(BadRequestException)
      expect(stripe.createCheckoutSession).not.toHaveBeenCalled()
    })
  })

  describe('verifyPayment', () => {
    it('should return verified=true immediately when order is already PAID', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        status: 'PAID',
      })

      const result = await service.verifyPayment(userId, 'order-1')

      expect(result).toEqual({ verified: true })
      expect(stripe.retrieveSession).not.toHaveBeenCalled()
    })

    it('should return verified=false when order is neither PENDING nor PAID', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        status: 'CANCELLED',
        stripeSessionId: 'sess_x',
      })

      const result = await service.verifyPayment(userId, 'order-1')

      expect(result).toEqual({ verified: false })
      expect(stripe.retrieveSession).not.toHaveBeenCalled()
    })

    it('should return verified=false when PENDING but has no stripeSessionId', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        stripeSessionId: null,
      })

      const result = await service.verifyPayment(userId, 'order-1')

      expect(result).toEqual({ verified: false })
      expect(stripe.retrieveSession).not.toHaveBeenCalled()
    })

    it('should mark order PAID and return verified=true when Stripe reports paid', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        stripeSessionId: 'sess_paid',
      })
      stripe.retrieveSession.mockResolvedValue({ payment_status: 'paid' })
      prisma.order.update.mockResolvedValue({})

      const result = await service.verifyPayment(userId, 'order-1')

      expect(stripe.retrieveSession).toHaveBeenCalledWith('sess_paid')
      // 條件式更新 where 必須帶 status: 'PENDING'，避免重複/競態改寫
      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { id: 'order-1', status: 'PENDING' },
        data: { status: 'PAID', paidAt: expect.any(Date) },
      })
      expect(result).toEqual({ verified: true })
    })

    it('should return verified=false and not update when Stripe reports unpaid', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        stripeSessionId: 'sess_unpaid',
      })
      stripe.retrieveSession.mockResolvedValue({ payment_status: 'unpaid' })

      const result = await service.verifyPayment(userId, 'order-1')

      expect(result).toEqual({ verified: false })
      expect(prisma.order.update).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException when order belongs to another user', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        userId: 'someone-else',
      })

      await expect(service.verifyPayment(userId, 'order-1')).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('markAsPaidByStripe', () => {
    it('should mark a PENDING order as PAID with the stripe session id', async () => {
      prisma.order.findUnique.mockResolvedValue(mockOrder)
      prisma.order.update.mockResolvedValue({
        ...mockOrder,
        status: 'PAID',
      })

      await service.markAsPaidByStripe('order-1', 'sess_hook')

      expect(prisma.order.update).toHaveBeenCalledWith({
        where: { id: 'order-1', status: 'PENDING' },
        data: {
          status: 'PAID',
          paidAt: expect.any(Date),
          stripeSessionId: 'sess_hook',
        },
      })
    })

    it('should be idempotent and skip update when order is already PAID', async () => {
      const paidOrder = { ...mockOrder, status: 'PAID' }
      prisma.order.findUnique.mockResolvedValue(paidOrder)

      const result = await service.markAsPaidByStripe('order-1', 'sess_hook')

      expect(result).toBe(paidOrder)
      expect(prisma.order.update).not.toHaveBeenCalled()
    })

    it('should throw BadRequestException when order is CANCELLED', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        status: 'CANCELLED',
      })

      await expect(
        service.markAsPaidByStripe('order-1', 'sess_hook'),
      ).rejects.toThrow(BadRequestException)
      expect(prisma.order.update).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException when order does not exist', async () => {
      prisma.order.findUnique.mockResolvedValue(null)

      await expect(
        service.markAsPaidByStripe('non-existent', 'sess_hook'),
      ).rejects.toThrow(NotFoundException)
    })
  })
})
