import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CouponsService } from '../coupons/coupons.service'

@Injectable()
export class CartService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly couponsService: CouponsService,
  ) {}

  // 取得或建立用戶的購物車
  private async getOrCreateCart(userId: string) {
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
        coupon: true,
      },
    })

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: { product: true },
          },
          coupon: true,
        },
      })
    }

    return cart
  }

  // 取得購物車
  async getCart(userId: string) {
    const cart = await this.getOrCreateCart(userId)

    // 計算總金額
    const total = cart.items.reduce(
      (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
      0,
    )

    // 計算折扣後金額
    const finalTotal = cart.coupon
      ? Math.round(total * (cart.coupon.percent / 100))
      : total

    return {
      id: cart.id,
      items: cart.items.map(item => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        product: {
          id: item.product?.id,
          title: item.product?.title,
          price: item.product?.price,
          imageUrl: item.product?.imageUrl,
        },
        finalTotal: (item.product?.price ?? 0) * item.quantity,
      })),
      total,
      finalTotal,
      coupon: cart.coupon
        ? {
            code: cart.coupon.code,
            title: cart.coupon.title,
            percent: cart.coupon.percent,
          }
        : null,
    }
  }

  // 套用優惠券
  async applyCoupon(userId: string, code: string) {
    const validated = await this.couponsService.validate(code)
    const cart = await this.getOrCreateCart(userId)

    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: validated.id },
    })

    return this.getCart(userId)
  }

  // 移除優惠券
  async removeCoupon(userId: string) {
    const cart = await this.getOrCreateCart(userId)

    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: null },
    })

    return this.getCart(userId)
  }

  // 加入購物車
  async addItem(userId: string, productId: string, quantity: number) {
    // 確認商品存在
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    })
    if (!product?.isEnabled) {
      throw new NotFoundException('商品不存在')
    }

    const cart = await this.getOrCreateCart(userId)

    // 檢查商品是否已在購物車中
    const existingItem = cart.items.find(item => item.productId === productId)

    if (existingItem) {
      // 更新數量
      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      })
    } else {
      // 新增項目
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
        },
      })
    }

    return this.getCart(userId)
  }

  // 更新購物車項目數量
  async updateItem(userId: string, itemId: string, quantity: number) {
    const cart = await this.getOrCreateCart(userId)
    const item = cart.items.find(i => i.id === itemId)

    if (!item) {
      throw new NotFoundException('購物車項目不存在')
    }

    if (quantity < 1) {
      throw new BadRequestException('數量至少為 1')
    }

    await this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    })

    return this.getCart(userId)
  }

  // 移除購物車項目
  async removeItem(userId: string, itemId: string) {
    const cart = await this.getOrCreateCart(userId)
    const item = cart.items.find(i => i.id === itemId)

    if (!item) {
      throw new NotFoundException('購物車項目不存在')
    }

    await this.prisma.cartItem.delete({ where: { id: itemId } })

    return this.getCart(userId)
  }

  // 清空購物車
  async clearCart(userId: string) {
    const cart = await this.getOrCreateCart(userId)

    await this.prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    })

    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: null },
    })

    return { message: '購物車已清空' }
  }
}
