import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common'
import { CartService } from './cart.service'
import { AddToCartDto } from './dto/add-to-cart.dto'
import { UpdateCartItemDto } from './dto/update-cart-item.dto'
import { ValidateCouponDto } from '../coupons/dto/validate-coupon.dto'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

interface AuthRequest {
  user: { id: string; email: string; role: string }
}

@Controller('cart')
@UseGuards(JwtAuthGuard) // 所有購物車操作都需要登入
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // GET /cart - 取得購物車
  @Get()
  getCart(@Request() req: AuthRequest) {
    return this.cartService.getCart(req.user.id)
  }

  // POST /cart - 加入購物車
  @Post()
  addItem(@Request() req: AuthRequest, @Body() dto: AddToCartDto) {
    return this.cartService.addItem(req.user.id, dto.productId, dto.quantity)
  }

  // POST /cart/coupon - 套用優惠券
  @Post('coupon')
  applyCoupon(@Request() req: AuthRequest, @Body() dto: ValidateCouponDto) {
    return this.cartService.applyCoupon(req.user.id, dto.code)
  }

  // DELETE /cart/coupon - 移除優惠券
  @Delete('coupon')
  removeCoupon(@Request() req: AuthRequest) {
    return this.cartService.removeCoupon(req.user.id)
  }

  // PUT /cart/:itemId - 更新數量
  @Put(':itemId')
  updateItem(
    @Request() req: AuthRequest,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(req.user.id, itemId, dto.quantity)
  }

  // DELETE /cart/:itemId - 移除項目
  @Delete(':itemId')
  removeItem(@Request() req: AuthRequest, @Param('itemId') itemId: string) {
    return this.cartService.removeItem(req.user.id, itemId)
  }

  // DELETE /cart - 清空購物車
  @Delete()
  clearCart(@Request() req: AuthRequest) {
    return this.cartService.clearCart(req.user.id)
  }
}
