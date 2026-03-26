import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../prisma/prisma.service'
import { StripeService } from '../stripe/stripe.service'

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeService: StripeService,
    private readonly configService: ConfigService,
  ) {}

  // 建立訂單（從購物車結帳）
  async create(
    userId: string,
    data: {
      couponCode?: string
      message?: string
      recipientName: string
      recipientPhone: string
      recipientAddress: string
      recipientEmail: string
    },
  ) {
    // 取得購物車
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    })

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('購物車是空的')
    }

    // 計算總金額
    const total = cart.items.reduce(
      (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
      0,
    )

    // 處理優惠券
    let couponId: string | null = null
    let finalTotal = total

    if (data.couponCode) {
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: data.couponCode.toUpperCase() },
      })

      if (!coupon?.isEnabled || new Date() > coupon.dueDate) {
        throw new BadRequestException('優惠券無效或已過期')
      }

      couponId = coupon.id
      finalTotal = Math.floor(total * (coupon.percent / 100))
    }

    // 建立訂單 + 清空購物車（用 Transaction 確保兩步操作一致性）
    const order = await this.prisma.$transaction(async tx => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          total,
          finalTotal,
          couponId,
          message: data.message,
          recipientName: data.recipientName,
          recipientPhone: data.recipientPhone,
          recipientAddress: data.recipientAddress,
          recipientEmail: data.recipientEmail,
          items: {
            create: cart.items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product?.price ?? 0,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      })

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
      await tx.cart.update({
        where: { id: cart.id },
        data: { couponId: null },
      })

      return newOrder
    })

    return order
  }

  // 取得用戶訂單列表
  async findByUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: { include: { product: true } },
        coupon: true,
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  // 取得單一訂單詳情
  async findOne(userId: string, orderId: string, isAdmin = false) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { product: true } },
        coupon: true,
        user: { select: { id: true, email: true, name: true } },
      },
    })

    if (!order) {
      throw new NotFoundException('訂單不存在')
    }

    // 非 Admin 只能看自己的訂單
    if (!isAdmin && order.userId !== userId) {
      throw new NotFoundException('訂單不存在')
    }

    return order
  }

  // [Admin] 取得所有訂單
  async findAll() {
    return this.prisma.order.findMany({
      include: {
        items: { include: { product: true } },
        coupon: true,
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  // [Admin] 更新訂單狀態（標記已付款）
  async markAsPaid(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } })

    if (!order) {
      throw new NotFoundException('訂單不存在')
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException('只有待付款的訂單可以標記為已付款')
    }

    return this.prisma.order.update({
      where: { id: orderId, status: 'PENDING' },
      data: { status: 'PAID', paidAt: new Date() },
    })
  }

  // 取消訂單
  async cancel(orderId: string, userId: string, isAdmin = false) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } })

    if (!order) {
      throw new NotFoundException('訂單不存在')
    }

    // 非 Admin 只能取消自己的訂單
    if (!isAdmin && order.userId !== userId) {
      throw new NotFoundException('訂單不存在')
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException('只有待付款的訂單可以取消')
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
    })
  }

  // 建立 Stripe Checkout Session
  async createCheckoutSession(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } } },
    })

    if (!order) {
      throw new NotFoundException('訂單不存在')
    }

    if (order.userId !== userId) {
      throw new NotFoundException('訂單不存在')
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException('此訂單無法進行付款')
    }

    // 若已有未過期的 Session，直接回傳
    if (order.stripeSessionId) {
      const existingSession = await this.stripeService.retrieveSession(
        order.stripeSessionId,
      )
      if (existingSession.status === 'open') {
        return { checkoutUrl: existingSession.url }
      }
    }

    const frontendUrl = this.configService.get<string>('FRONTEND_URL')

    const session = await this.stripeService.createCheckoutSession({
      orderId: order.id,
      orderName: `MapleStory Shop 訂單`,
      totalAmount: order.finalTotal,
      customerEmail: order.recipientEmail,
      successUrl: `${frontendUrl}/customerCheckout/${orderId}?payment=success`,
      cancelUrl: `${frontendUrl}/customerCheckout/${orderId}?payment=cancelled`,
    })

    await this.prisma.order.update({
      where: { id: orderId },
      data: { stripeSessionId: session.id },
    })

    return { checkoutUrl: session.url }
  }

  // 驗證 Stripe 付款狀態（前端 redirect 回來後呼叫）
  async verifyPayment(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    })

    if (!order) {
      throw new NotFoundException('訂單不存在')
    }

    if (order.userId !== userId) {
      throw new NotFoundException('訂單不存在')
    }

    // 已付款，直接回傳
    if (order.status === 'PAID') {
      return { verified: true }
    }

    // 沒有 Stripe session 或非 PENDING，無法驗證
    if (order.status !== 'PENDING' || !order.stripeSessionId) {
      return { verified: false }
    }

    // 向 Stripe 確認 session 狀態
    const session = await this.stripeService.retrieveSession(
      order.stripeSessionId,
    )

    if (session.payment_status === 'paid') {
      await this.prisma.order.update({
        where: { id: orderId, status: 'PENDING' },
        data: {
          status: 'PAID',
          paidAt: new Date(),
        },
      })
      return { verified: true }
    }

    return { verified: false }
  }

  // [Stripe Webhook] 標記訂單已付款（具備 idempotency）
  async markAsPaidByStripe(orderId: string, stripeSessionId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    })

    if (!order) {
      throw new NotFoundException('訂單不存在')
    }

    // 已付款，略過（idempotent）
    if (order.status === 'PAID') {
      return order
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException('只有待付款的訂單可以標記為已付款')
    }

    return this.prisma.order.update({
      where: { id: orderId, status: 'PENDING' },
      data: {
        status: 'PAID',
        paidAt: new Date(),
        stripeSessionId,
      },
    })
  }
}
