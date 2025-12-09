import {
  BadRequestException,
  Controller,
  Inject,
  NotFoundException,
} from '@nestjs/common'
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
  async findAll(
    @Payload()
    data?: {
      page?: number
      pageSize?: number
      includeDisabled?: boolean
    }
  ) {
    try {
      return await this.couponsService.findAll(
        data?.page,
        data?.pageSize,
        data?.includeDisabled
      )
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : '取得優惠券列表失敗',
      }
    }
  }

  @MessagePattern('coupons.findOne')
  async findOne(@Payload() id: string) {
    try {
      return await this.couponsService.findOne(id)
    } catch (error) {
      if (error instanceof NotFoundException) {
        return {
          success: false,
          message: error.message || '優惠券不存在',
        }
      }
      return {
        success: false,
        message: error instanceof Error ? error.message : '取得優惠券失敗',
      }
    }
  }

  @MessagePattern('coupons.create')
  async create(@Payload() createCouponDto: CreateCouponDto) {
    try {
      return await this.couponsService.create(createCouponDto)
    } catch (error) {
      if (error instanceof BadRequestException) {
        return {
          success: false,
          message: error.message || '建立優惠券失敗',
        }
      }
      return {
        success: false,
        message: error instanceof Error ? error.message : '建立優惠券失敗',
      }
    }
  }

  @MessagePattern('coupons.update')
  async update(
    @Payload() data: { id: string; updateCouponDto: UpdateCouponDto }
  ) {
    try {
      return await this.couponsService.update(data.id, data.updateCouponDto)
    } catch (error) {
      if (error instanceof NotFoundException) {
        return {
          success: false,
          message: error.message || '優惠券不存在',
        }
      }
      if (error instanceof BadRequestException) {
        return {
          success: false,
          message: error.message || '更新優惠券失敗',
        }
      }
      return {
        success: false,
        message: error instanceof Error ? error.message : '更新優惠券失敗',
      }
    }
  }

  @MessagePattern('coupons.remove')
  async remove(@Payload() id: string) {
    try {
      return await this.couponsService.remove(id)
    } catch (error) {
      if (error instanceof NotFoundException) {
        return {
          success: false,
          message: error.message || '優惠券不存在',
        }
      }
      return {
        success: false,
        message: error instanceof Error ? error.message : '刪除優惠券失敗',
      }
    }
  }

  @MessagePattern('coupons.apply')
  async applyCoupon(@Payload() applyCouponDto: ApplyCouponDto) {
    return this.couponsService.applyCoupon(applyCouponDto)
  }
}
