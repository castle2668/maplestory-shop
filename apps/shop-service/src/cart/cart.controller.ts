import { Controller, Inject } from '@nestjs/common'
import { MessagePattern, Payload } from '@nestjs/microservices'

import { CartService } from './cart.service'
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto'

@Controller()
export class CartController {
  constructor(@Inject(CartService) private readonly cartService: CartService) {}

  @MessagePattern('cart.get')
  async getCart(@Payload() userId: string) {
    return this.cartService.getCart(userId)
  }

  @MessagePattern('cart.add')
  async addToCart(
    @Payload() data: { userId: string; addToCartDto: AddToCartDto }
  ) {
    return this.cartService.addToCart(data.userId, data.addToCartDto)
  }

  @MessagePattern('cart.update')
  async updateCartItem(
    @Payload()
    data: {
      userId: string
      productId: string
      updateCartItemDto: UpdateCartItemDto
    }
  ) {
    return this.cartService.updateCartItem(
      data.userId,
      data.productId,
      data.updateCartItemDto
    )
  }

  @MessagePattern('cart.remove')
  async removeCartItem(@Payload() data: { userId: string; productId: string }) {
    return this.cartService.removeCartItem(data.userId, data.productId)
  }

  @MessagePattern('cart.clear')
  async clearCart(@Payload() userId: string) {
    return this.cartService.clearCart(userId)
  }

  @MessagePattern('cart.applyCoupon')
  async applyCoupon(@Payload() data: { userId: string; couponCode: string }) {
    return this.cartService.applyCoupon(data.userId, data.couponCode)
  }
}
