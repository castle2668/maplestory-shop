import { Controller, Inject } from '@nestjs/common'
import { MessagePattern, Payload } from '@nestjs/microservices'

import { CouponsService } from './coupons.service'
import {
  ApplyCouponDto,
  CreateCouponDto,
  UpdateCouponDto,
} from './dto/coupon.dto'

@Controller()
export class CouponsController {
  constructor(
    @Inject(CouponsService) private readonly couponsService: CouponsService
  ) {}

  @MessagePattern('coupons.findAll')
  async findAll() {
    return this.couponsService.findAll()
  }

  @MessagePattern('coupons.findOne')
  async findOne(@Payload() id: string) {
    return this.couponsService.findOne(id)
  }

  @MessagePattern('coupons.create')
  async create(@Payload() createCouponDto: CreateCouponDto) {
    return this.couponsService.create(createCouponDto)
  }

  @MessagePattern('coupons.update')
  async update(
    @Payload() data: { id: string; updateCouponDto: UpdateCouponDto }
  ) {
    return this.couponsService.update(data.id, data.updateCouponDto)
  }

  @MessagePattern('coupons.remove')
  async remove(@Payload() id: string) {
    return this.couponsService.remove(id)
  }

  @MessagePattern('coupons.apply')
  async applyCoupon(@Payload() applyCouponDto: ApplyCouponDto) {
    return this.couponsService.applyCoupon(applyCouponDto)
  }
}
