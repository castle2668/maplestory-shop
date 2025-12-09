import { Injectable, NotFoundException, Optional } from '@nestjs/common'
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
    @Optional() @InjectRedis() private readonly redis?: Redis
  ) {
    console.log('ProductsService 實例化中...')
    console.log(
      'ProductRepository:',
      this.productRepository ? '已注入' : '未注入'
    )
    console.log('Redis:', this.redis ? '已注入' : '未注入（可選）')
  }

  /**
   * 取得商品列表（分頁）
   */
  async findAll(
    page: number = 1,
    pageSize: number = 10,
    includeDisabled: boolean = false
  ) {
    const whereCondition = includeDisabled ? {} : { is_enabled: 1 }

    const [products, total] = await this.productRepository.findAndCount({
      where: whereCondition,
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { createdAt: 'DESC' },
    })

    const totalPages = Math.ceil(total / pageSize)

    return {
      success: true,
      products,
      pagination: {
        total_pages: totalPages,
        current_page: page,
        has_pre: page > 1,
        has_next: page < totalPages,
        category: '', // 前端期望的欄位，目前不支援分類篩選
      },
    }
  }

  /**
   * 取得所有商品（不分頁）
   */
  async findAllProducts() {
    try {
      // 嘗試從 Redis 快取取得
      if (this.redis) {
        try {
          const cached = await this.redis.get(this.CACHE_KEY_ALL_PRODUCTS)
          if (cached) {
            return {
              success: true,
              products: JSON.parse(cached),
            }
          }
        } catch (redisError) {
          // Redis 錯誤不中斷流程，繼續從資料庫取得
          console.warn('Redis 快取讀取失敗，從資料庫取得:', redisError)
        }
      }

      // 從資料庫取得
      const products = await this.productRepository.find({
        where: { is_enabled: 1 },
        order: { createdAt: 'DESC' },
      })

      // 存入 Redis 快取（失敗不影響返回）
      if (this.redis) {
        try {
          await this.redis.setex(
            this.CACHE_KEY_ALL_PRODUCTS,
            this.CACHE_TTL,
            JSON.stringify(products)
          )
        } catch (redisError) {
          console.warn('Redis 快取寫入失敗:', redisError)
        }
      }

      return {
        success: true,
        products: products || [],
      }
    } catch (error) {
      console.error('findAllProducts 錯誤:', error)
      return {
        success: false,
        products: [],
        message: error instanceof Error ? error.message : '取得產品列表失敗',
      }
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
    // 生成唯一的產品 ID（使用時間戳 + 隨機字串）
    const productId = `${Date.now()}${Math.random().toString(36).substring(2, 15)}`

    const newProduct = this.productRepository.create({
      id: productId,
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
    if (!this.redis) {
      return
    }
    try {
      await this.redis.del(this.CACHE_KEY_ALL_PRODUCTS)
    } catch (error) {
      console.warn('清除 Redis 快取失敗:', error)
    }
  }
}
