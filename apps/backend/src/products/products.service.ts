import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  // 取得所有商品（支援分頁、分類篩選）
  async findAll(params: { page?: number; limit?: number; category?: string }) {
    const { page = 1, limit = 20, category } = params
    const skip = (page - 1) * limit

    const where = {
      isEnabled: true,
      ...(category && { category }),
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ])

    return {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  // 取得單一商品
  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } })
    if (!product) {
      throw new NotFoundException('商品不存在')
    }
    return product
  }

  // 取得所有分類
  async getCategories() {
    const products = await this.prisma.product.findMany({
      where: { isEnabled: true },
      select: { category: true },
      distinct: ['category'],
    })
    return products.map(p => p.category)
  }

  // [Admin] 新增商品
  async create(data: {
    title: string
    price: number
    originPrice: number
    category: string
    imageUrl: string
    description?: string
  }) {
    return this.prisma.product.create({ data })
  }

  // [Admin] 更新商品
  async update(
    id: string,
    data: Partial<{
      title: string
      price: number
      originPrice: number
      category: string
      imageUrl: string
      description: string
      isEnabled: boolean
    }>,
  ) {
    await this.findOne(id) // 確認存在
    return this.prisma.product.update({ where: { id }, data })
  }

  // [Admin] 刪除商品（軟刪除）
  async remove(id: string) {
    await this.findOne(id)
    return this.prisma.product.update({
      where: { id },
      data: { isEnabled: false },
    })
  }
}
