import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  // 取得所有優惠券（Admin）
  async findAll() {
    return this.prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    })
  }

  // 取得單一優惠券
  async findOne(id: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } })
    if (!coupon) {
      throw new NotFoundException('優惠券不存在')
    }
    return coupon
  }

  // 驗證優惠券
  async validate(code: string) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    })

    if (!coupon) {
      throw new NotFoundException('優惠券不存在')
    }

    if (!coupon.isEnabled) {
      throw new BadRequestException('優惠券已停用')
    }

    if (new Date() > coupon.dueDate) {
      throw new BadRequestException('優惠券已過期')
    }

    return {
      id: coupon.id,
      code: coupon.code,
      title: coupon.title,
      percent: coupon.percent,
      message: `折扣 ${coupon.percent}%（打 ${coupon.percent / 10} 折）`,
    }
  }

  // 新增優惠券（Admin）
  async create(data: {
    code: string
    title: string
    percent: number
    dueDate: string
  }) {
    const existing = await this.prisma.coupon.findUnique({
      where: { code: data.code.toUpperCase() },
    })

    if (existing) {
      throw new ConflictException('優惠碼已存在')
    }

    return this.prisma.coupon.create({
      data: {
        code: data.code.toUpperCase(),
        title: data.title,
        percent: data.percent,
        dueDate: new Date(data.dueDate),
      },
    })
  }

  // 更新優惠券（Admin）
  async update(
    id: string,
    data: Partial<{
      code: string
      title: string
      percent: number
      dueDate: string
      isEnabled: boolean
    }>,
  ) {
    await this.findOne(id)
    return this.prisma.coupon.update({
      where: { id },
      data: {
        ...data,
        code: data.code?.toUpperCase(),
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
    })
  }

  // 刪除優惠券（Admin）
  async remove(id: string) {
    await this.findOne(id)
    await this.prisma.coupon.update({
      where: { id },
      data: { isEnabled: false },
    })
    return { message: '優惠券已刪除' }
  }
}
