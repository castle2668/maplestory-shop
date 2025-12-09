import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { CouponsService } from '../coupons/coupons.service'
import { ProductsService } from '../products/products.service'
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto'
import { Cart } from './entities/cart.entity'

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @Inject(forwardRef(() => ProductsService))
    private readonly productsService: ProductsService,
    @Inject(forwardRef(() => CouponsService))
    private readonly couponsService: CouponsService
  ) {
    if (!this.productsService) {
      console.error('❌ ProductsService 未正確注入到 CartService')
    } else {
      console.log('✅ ProductsService 已注入到 CartService')
    }
    if (!this.couponsService) {
      console.error('❌ CouponsService 未正確注入到 CartService')
    } else {
      console.log('✅ CouponsService 已注入到 CartService')
    }
  }

  /**
   * 取得購物車
   */
  async getCart(userId: string) {
    let cart = await this.cartRepository.findOne({
      where: { userId },
    })

    if (!cart) {
      // 如果購物車不存在，建立新的購物車
      cart = this.cartRepository.create({
        userId,
        products: [],
        coupon: null,
      })
      await this.cartRepository.save(cart)
    }

    // 取得每個購物車項目的完整產品資訊
    if (!this.productsService) {
      console.error('❌ ProductsService 未注入，無法取得產品資訊')
      return {
        success: true,
        data: {
          carts: [],
          total: 0,
          final_total: 0,
          coupon: cart.coupon,
        },
      }
    }

    const cartsWithProducts = await Promise.all(
      (cart.products || []).map(async (item: any) => {
        try {
          // 取得產品資訊
          const productResult = await this.productsService.findOne(
            item.product_id
          )
          const product = productResult.product

          // 計算該項目的最終總價
          const price = parseInt(product.price, 10)
          const qty = item.qty || 1
          const final_total = price * qty

          // 返回符合 Firebase 版本格式的購物車項目
          return {
            id: item.product_id, // 使用 product_id 作為 id
            product_id: item.product_id,
            qty,
            final_total,
            product: {
              id: product.id,
              title: product.title,
              imageUrl: product.imageUrl || '',
              price: parseInt(product.price, 10),
              origin_price: product.origin_price || null,
              category: product.category || '',
            },
          }
        } catch (error) {
          // 如果產品不存在，跳過該項目
          console.warn(
            `產品 ${item.product_id} 不存在，已從購物車中移除`,
            error
          )
          return null
        }
      })
    )

    // 過濾掉不存在的產品
    const validCarts = cartsWithProducts.filter(item => item !== null)

    // 計算總金額
    const total = validCarts.reduce((sum: number, item: any) => {
      return sum + (item.final_total || 0)
    }, 0)

    // 計算折扣後金額
    let final_total = total
    if (cart.coupon && cart.coupon.percent) {
      const discount = (total * cart.coupon.percent) / 100
      final_total = Math.max(0, total - discount)
    }

    return {
      success: true,
      data: {
        carts: validCarts,
        total,
        final_total,
        coupon: cart.coupon,
      },
    }
  }

  /**
   * 加入購物車
   */
  async addToCart(userId: string, addToCartDto: AddToCartDto) {
    let cart = await this.cartRepository.findOne({
      where: { userId },
    })

    if (!cart) {
      cart = this.cartRepository.create({
        userId,
        products: [],
        coupon: null,
      })
    }

    const products = cart.products || []
    const existingIndex = products.findIndex(
      (item: any) => item.product_id === addToCartDto.product_id
    )

    if (existingIndex >= 0) {
      // 更新數量
      products[existingIndex].qty += addToCartDto.qty || 1
    } else {
      // 新增商品
      products.push({
        product_id: addToCartDto.product_id,
        qty: addToCartDto.qty || 1,
      })
    }

    cart.products = products
    await this.cartRepository.save(cart)

    return {
      success: true,
      message: '商品已加入購物車',
    }
  }

  /**
   * 更新購物車項目
   */
  async updateCartItem(
    userId: string,
    productId: string,
    updateCartItemDto: UpdateCartItemDto
  ) {
    const cart = await this.cartRepository.findOne({
      where: { userId },
    })

    if (!cart) {
      return {
        success: false,
        message: '購物車不存在',
      }
    }

    const products = cart.products || []
    const index = products.findIndex(
      (item: any) => item.product_id === productId
    )

    if (index === -1) {
      return {
        success: false,
        message: '購物車項目不存在',
      }
    }

    products[index].qty = updateCartItemDto.qty
    cart.products = products
    await this.cartRepository.save(cart)

    return {
      success: true,
      message: '購物車項目更新成功',
    }
  }

  /**
   * 刪除購物車項目
   */
  async removeCartItem(userId: string, productId: string) {
    const cart = await this.cartRepository.findOne({
      where: { userId },
    })

    if (!cart) {
      return {
        success: false,
        message: '購物車不存在',
      }
    }

    const products = cart.products || []
    const index = products.findIndex(
      (item: any) => item.product_id === productId
    )

    if (index === -1) {
      return {
        success: false,
        message: '購物車項目不存在',
      }
    }

    products.splice(index, 1)
    cart.products = products
    await this.cartRepository.save(cart)

    return {
      success: true,
      message: '購物車項目刪除成功',
    }
  }

  /**
   * 清空購物車
   */
  async clearCart(userId: string) {
    const cart = await this.cartRepository.findOne({
      where: { userId },
    })

    if (!cart) {
      // 如果購物車不存在，視為已經清空（可能已經被清空或從未建立）
      return {
        success: true,
        message: '購物車已清空（購物車不存在）',
      }
    }

    cart.products = []
    cart.coupon = null
    await this.cartRepository.save(cart)

    return {
      success: true,
      message: '購物車已清空',
    }
  }

  /**
   * 套用優惠券
   */
  async applyCoupon(userId: string, couponCode: string) {
    let cart = await this.cartRepository.findOne({
      where: { userId },
    })

    if (!cart) {
      cart = this.cartRepository.create({
        userId,
        products: [],
        coupon: null,
      })
    }

    // 使用 couponsService 驗證優惠券
    const couponResult = await this.couponsService.applyCoupon({
      code: couponCode,
    })

    if (!couponResult.success || !couponResult.coupon) {
      return {
        success: false,
        message: couponResult.message || '優惠券套用失敗',
      }
    }

    // 將優惠券資訊存入購物車
    cart.coupon = {
      id: couponResult.coupon.id,
      code: couponResult.coupon.code,
      title: couponResult.coupon.title,
      percent: couponResult.coupon.percent,
    }

    await this.cartRepository.save(cart)

    return {
      success: true,
      message: '優惠券套用成功',
      coupon: cart.coupon,
    }
  }
}
