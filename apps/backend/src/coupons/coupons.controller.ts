import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common'
import { CouponsService } from './coupons.service'
import { CreateCouponDto } from './dto/create-coupon.dto'
import { ValidateCouponDto } from './dto/validate-coupon.dto'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { AdminGuard } from '../auth/guards/admin.guard'

@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  // POST /coupons/validate - 驗證優惠券（需登入）
  @UseGuards(JwtAuthGuard)
  @Post('validate')
  validate(@Body() dto: ValidateCouponDto) {
    return this.couponsService.validate(dto.code)
  }

  // GET /coupons - 取得所有優惠券（Admin）
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get()
  findAll() {
    return this.couponsService.findAll()
  }

  // POST /coupons - 新增優惠券（Admin）
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  create(@Body() dto: CreateCouponDto) {
    return this.couponsService.create(dto)
  }

  // PUT /coupons/:id - 更新優惠券（Admin）
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateCouponDto>) {
    return this.couponsService.update(id, dto)
  }

  // DELETE /coupons/:id - 刪除優惠券（Admin）
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.couponsService.remove(id)
  }
}
