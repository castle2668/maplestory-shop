import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { InjectRedis } from '@nestjs-modules/ioredis'
import { Redis } from 'ioredis'
import { Repository } from 'typeorm'

import { CreateProductDto, UpdateProductDto } from './dto/product.dto'
import { Product } from './entities/product.entity'

@Injectable()
export class ProductsService {
  private readonly CACHE_TTL = 3600 // 1 小時
  private readonly CACHE_KEY_ALL_PRODUCTS = 'products:all'

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRedis() private readonly redis: Redis
  ) {}

  /**
   * 取得商品列表（分頁）
   */
  async findAll(page: number = 1, pageSize: number = 10) {
    const [products, total] = await this.productRepository.findAndCount({
      where: { is_enabled: 1 },
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { createdAt: 'DESC' },
    })

    return {
      success: true,
      products,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    }
  }

  /**
   * 取得所有商品（不分頁）
   */
  async findAllProducts() {
    // 嘗試從 Redis 快取取得
    const cached = await this.redis.get(this.CACHE_KEY_ALL_PRODUCTS)
    if (cached) {
      return {
        success: true,
        products: JSON.parse(cached),
      }
    }

    // 從資料庫取得
    const products = await this.productRepository.find({
      where: { is_enabled: 1 },
      order: { createdAt: 'DESC' },
    })

    // 存入 Redis 快取
    await this.redis.setex(
      this.CACHE_KEY_ALL_PRODUCTS,
      this.CACHE_TTL,
      JSON.stringify(products)
    )

    return {
      success: true,
      products,
    }
  }

  /**
   * 取得單一商品
   */
  async findOne(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
    })

    if (!product) {
      throw new NotFoundException('商品不存在')
    }

    return {
      success: true,
      product,
    }
  }

  /**
   * 建立商品
   */
  async create(createProductDto: CreateProductDto) {
    const newProduct = this.productRepository.create({
      ...createProductDto,
      is_enabled: createProductDto.is_enabled ? 1 : 0,
    })

    const savedProduct = await this.productRepository.save(newProduct)

    // 清除快取
    await this.clearCache()

    return {
      success: true,
      message: '商品建立成功',
      product: savedProduct,
    }
  }

  /**
   * 更新商品
   */
  async update(id: string, updateProductDto: UpdateProductDto) {
    const product = await this.productRepository.findOne({
      where: { id },
    })

    if (!product) {
      throw new NotFoundException('商品不存在')
    }

    Object.assign(product, {
      ...updateProductDto,
      is_enabled:
        updateProductDto.is_enabled !== undefined
          ? updateProductDto.is_enabled
            ? 1
            : 0
          : product.is_enabled,
    })

    const updatedProduct = await this.productRepository.save(product)

    // 清除快取
    await this.clearCache()

    return {
      success: true,
      message: '商品更新成功',
      product: updatedProduct,
    }
  }

  /**
   * 刪除商品
   */
  async remove(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
    })

    if (!product) {
      throw new NotFoundException('商品不存在')
    }

    await this.productRepository.remove(product)

    // 清除快取
    await this.clearCache()

    return {
      success: true,
      message: '商品刪除成功',
    }
  }

  /**
   * 清除快取
   */
  private async clearCache() {
    await this.redis.del(this.CACHE_KEY_ALL_PRODUCTS)
  }
}
