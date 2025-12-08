import { Injectable, NotFoundException } from '@nestjs/common'

import { ProductsService } from '../products/products.service'
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto'

@Injectable()
export class CartService {
  // 暫時使用記憶體中的購物車資料，之後可以改為資料庫
  private carts: Map<string, any> = new Map()

  constructor(private readonly productsService: ProductsService) {}

  /**
   * 取得購物車
   */
  async getCart(userId: string) {
    const cart = this.carts.get(userId) || {
      userId,
      products: [],
      coupon: null,
    }

    // 取得每個購物車項目的完整產品資訊
    const cartsWithProducts = await Promise.all(
      cart.products.map(async (item: any) => {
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
    let cart = this.carts.get(userId)
    if (!cart) {
      cart = {
        userId,
        products: [],
        coupon: null,
      }
    }

    const existingIndex = cart.products.findIndex(
      (item: any) => item.product_id === addToCartDto.product_id
    )

    if (existingIndex >= 0) {
      // 更新數量
      cart.products[existingIndex].qty += addToCartDto.qty || 1
    } else {
      // 新增商品
      cart.products.push({
        product_id: addToCartDto.product_id,
        qty: addToCartDto.qty || 1,
      })
    }

    this.carts.set(userId, cart)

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
    const cart = this.carts.get(userId)
    if (!cart) {
      return {
        success: false,
        message: '購物車不存在',
      }
    }

    const index = cart.products.findIndex(
      (item: any) => item.product_id === productId
    )

    if (index === -1) {
      return {
        success: false,
        message: '購物車項目不存在',
      }
    }

    cart.products[index].qty = updateCartItemDto.qty
    this.carts.set(userId, cart)

    return {
      success: true,
      message: '購物車項目更新成功',
    }
  }

  /**
   * 刪除購物車項目
   */
  async removeCartItem(userId: string, productId: string) {
    const cart = this.carts.get(userId)
    if (!cart) {
      return {
        success: false,
        message: '購物車不存在',
      }
    }

    const index = cart.products.findIndex(
      (item: any) => item.product_id === productId
    )

    if (index === -1) {
      return {
        success: false,
        message: '購物車項目不存在',
      }
    }

    cart.products.splice(index, 1)
    this.carts.set(userId, cart)

    return {
      success: true,
      message: '購物車項目刪除成功',
    }
  }

  /**
   * 清空購物車
   */
  async clearCart(userId: string) {
    const cart = this.carts.get(userId)
    if (!cart) {
      return {
        success: false,
        message: '購物車不存在',
      }
    }

    cart.products = []
    cart.coupon = null
    this.carts.set(userId, cart)

    return {
      success: true,
      message: '購物車已清空',
    }
  }
}
