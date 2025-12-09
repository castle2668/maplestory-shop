import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import {
  ApplyCouponDto,
  CreateCouponDto,
  UpdateCouponDto,
} from './dto/coupon.dto'
import { Coupon } from './entities/coupon.entity'

@Injectable()
export class CouponsService implements OnModuleInit {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>
  ) {}

  async onModuleInit() {
    // 初始化一些優惠券資料（如果資料庫為空）
    const count = await this.couponRepository.count()
    if (count === 0) {
      const initialCoupons = [
        {
          id: 'BVjQgXGVpIhOGzb2a7h2',
          code: 'WELCOME10',
          title: '新會員專屬優惠',
          percent: 10,
          is_enabled: true,
          due_date: new Date('2025-12-31'),
        },
        {
          id: 'SUMMER2024',
          code: 'SUMMER20',
          title: '夏日特惠',
          percent: 20,
          is_enabled: true,
          due_date: new Date('2025-08-31'),
        },
        {
          id: 'VIP15',
          code: 'VIP15',
          title: 'VIP 會員優惠',
          percent: 15,
          is_enabled: true,
          due_date: new Date('2025-12-31'),
        },
        {
          id: 'FLASH30',
          code: 'FLASH30',
          title: '限時閃購',
          percent: 30,
          is_enabled: true,
          due_date: new Date('2025-06-30'),
        },
      ]
      await this.couponRepository.save(initialCoupons)
      console.log('✅ 已初始化優惠券資料')
    }
  }

  /**
   * 取得優惠券列表
   */
  async findAll() {
    const coupons = await this.couponRepository.find({
      where: { is_enabled: true },
      order: { createdAt: 'DESC' },
    })
    return {
      success: true,
      coupons,
    }
  }

  /**
   * 取得單一優惠券
   */
  async findOne(id: string) {
    const coupon = await this.couponRepository.findOne({
      where: { id },
    })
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
    const existing = await this.couponRepository.findOne({
      where: { code: createCouponDto.code },
    })
    if (existing) {
      throw new BadRequestException('優惠券代碼已存在')
    }

    const newCoupon = this.couponRepository.create({
      id: Date.now().toString(),
      ...createCouponDto,
      is_enabled: createCouponDto.is_enabled ?? true,
    })
    const savedCoupon = await this.couponRepository.save(newCoupon)
    return {
      success: true,
      message: '優惠券建立成功',
      coupon: savedCoupon,
    }
  }

  /**
   * 更新優惠券
   */
  async update(id: string, updateCouponDto: UpdateCouponDto) {
    const coupon = await this.couponRepository.findOne({
      where: { id },
    })
    if (!coupon) {
      throw new NotFoundException('優惠券不存在')
    }

    // 如果更新代碼，檢查是否重複
    if (updateCouponDto.code && updateCouponDto.code !== coupon.code) {
      const existing = await this.couponRepository.findOne({
        where: { code: updateCouponDto.code },
      })
      if (existing) {
        throw new BadRequestException('優惠券代碼已存在')
      }
    }

    Object.assign(coupon, updateCouponDto)
    const updatedCoupon = await this.couponRepository.save(coupon)

    return {
      success: true,
      message: '優惠券更新成功',
      coupon: updatedCoupon,
    }
  }

  /**
   * 刪除優惠券
   */
  async remove(id: string) {
    const coupon = await this.couponRepository.findOne({
      where: { id },
    })
    if (!coupon) {
      throw new NotFoundException('優惠券不存在')
    }

    await this.couponRepository.remove(coupon)
    return {
      success: true,
      message: '優惠券刪除成功',
    }
  }

  /**
   * 使用優惠券
   */
  async applyCoupon(applyCouponDto: ApplyCouponDto) {
    const coupon = await this.couponRepository.findOne({
      where: { code: applyCouponDto.code, is_enabled: true },
    })

    if (!coupon) {
      return {
        success: false,
        message: '優惠券不存在或已失效',
      }
    }

    // 檢查優惠券是否過期
    if (coupon.due_date) {
      const now = Date.now()
      const dueDateTimestamp = new Date(coupon.due_date).getTime()

      if (dueDateTimestamp < now) {
        return {
          success: false,
          message: '優惠券已過期',
        }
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
