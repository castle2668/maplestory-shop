import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'

import {
  ApplyCouponDto,
  CreateCouponDto,
  UpdateCouponDto,
} from './dto/coupon.dto'

@Injectable()
export class CouponsService {
  // 暫時使用記憶體中的優惠券資料，之後可以改為資料庫
  private coupons: any[] = [
    {
      id: 'BVjQgXGVpIhOGzb2a7h2',
      code: 'WELCOME10',
      title: '新會員專屬優惠',
      percent: 10,
      is_enabled: true,
      due_date: new Date('2025-12-31').toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'SUMMER2024',
      code: 'SUMMER20',
      title: '夏日特惠',
      percent: 20,
      is_enabled: true,
      due_date: new Date('2025-08-31').toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'VIP15',
      code: 'VIP15',
      title: 'VIP 會員優惠',
      percent: 15,
      is_enabled: true,
      due_date: new Date('2025-12-31').toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'FLASH30',
      code: 'FLASH30',
      title: '限時閃購',
      percent: 30,
      is_enabled: true,
      due_date: new Date('2025-06-30').toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]

  /**
   * 取得優惠券列表
   */
  async findAll() {
    const enabledCoupons = this.coupons.filter(c => c.is_enabled !== false)
    return {
      success: true,
      coupons: enabledCoupons,
    }
  }

  /**
   * 取得單一優惠券
   */
  async findOne(id: string) {
    const coupon = this.coupons.find(c => c.id === id)
    if (!coupon) {
      throw new NotFoundException('優惠券不存在')
    }
    return {
      success: true,
      coupon,
    }
  }

  /**
   * 建立優惠券
   */
  async create(createCouponDto: CreateCouponDto) {
    // 檢查代碼是否已存在
    const existing = this.coupons.find(c => c.code === createCouponDto.code)
    if (existing) {
      throw new BadRequestException('優惠券代碼已存在')
    }

    const newCoupon = {
      id: Date.now().toString(),
      ...createCouponDto,
      is_enabled: createCouponDto.is_enabled ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    this.coupons.push(newCoupon)
    return {
      success: true,
      message: '優惠券建立成功',
      coupon: newCoupon,
    }
  }

  /**
   * 更新優惠券
   */
  async update(id: string, updateCouponDto: UpdateCouponDto) {
    const index = this.coupons.findIndex(c => c.id === id)
    if (index === -1) {
      throw new NotFoundException('優惠券不存在')
    }

    // 如果更新代碼，檢查是否重複
    if (updateCouponDto.code) {
      const existing = this.coupons.find(
        (c, i) => c.code === updateCouponDto.code && i !== index
      )
      if (existing) {
        throw new BadRequestException('優惠券代碼已存在')
      }
    }

    this.coupons[index] = {
      ...this.coupons[index],
      ...updateCouponDto,
      updatedAt: new Date().toISOString(),
    }

    return {
      success: true,
      message: '優惠券更新成功',
      coupon: this.coupons[index],
    }
  }

  /**
   * 刪除優惠券
   */
  async remove(id: string) {
    const index = this.coupons.findIndex(c => c.id === id)
    if (index === -1) {
      throw new NotFoundException('優惠券不存在')
    }

    this.coupons.splice(index, 1)
    return {
      success: true,
      message: '優惠券刪除成功',
    }
  }

  /**
   * 使用優惠券
   */
  async applyCoupon(applyCouponDto: ApplyCouponDto) {
    const coupon = this.coupons.find(
      c => c.code === applyCouponDto.code && c.is_enabled !== false
    )

    if (!coupon) {
      throw new NotFoundException('優惠券不存在或已失效')
    }

    // 檢查優惠券是否過期
    if (coupon.due_date) {
      const now = Date.now()
      let dueDateTimestamp: number

      if (typeof coupon.due_date === 'string') {
        dueDateTimestamp = new Date(coupon.due_date).getTime()
      } else if (typeof coupon.due_date === 'number') {
        dueDateTimestamp =
          coupon.due_date < 1e12 ? coupon.due_date * 1000 : coupon.due_date
      } else {
        dueDateTimestamp = new Date(coupon.due_date).getTime()
      }

      if (dueDateTimestamp < now) {
        throw new BadRequestException('優惠券已過期')
      }
    }

    return {
      success: true,
      message: '優惠券使用成功',
      coupon: {
        id: coupon.id,
        code: coupon.code,
        title: coupon.title,
        percent: coupon.percent,
      },
    }
  }
}
