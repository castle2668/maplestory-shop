import { Injectable, NotFoundException } from '@nestjs/common'

import { CreateProductDto, UpdateProductDto } from './dto/product.dto'

@Injectable()
export class ProductsService {
  // 暫時使用記憶體中的商品資料，之後可以改為資料庫
  private products: any[] = []

  /**
   * 取得商品列表（分頁）
   */
  async findAll(page: number = 1, pageSize: number = 10) {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const enabledProducts = this.products.filter(p => p.is_enabled !== false)
    const paginatedProducts = enabledProducts.slice(start, end)

    return {
      success: true,
      products: paginatedProducts,
      pagination: {
        page,
        pageSize,
        total: enabledProducts.length,
        totalPages: Math.ceil(enabledProducts.length / pageSize),
      },
    }
  }

  /**
   * 取得所有商品（不分頁）
   */
  async findAllProducts() {
    const enabledProducts = this.products.filter(p => p.is_enabled !== false)
    return {
      success: true,
      products: enabledProducts,
    }
  }

  /**
   * 取得單一商品
   */
  async findOne(id: string) {
    const product = this.products.find(p => p.id === id)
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
    const newProduct = {
      id: Date.now().toString(),
      ...createProductDto,
      is_enabled: createProductDto.is_enabled ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    this.products.push(newProduct)
    return {
      success: true,
      message: '商品建立成功',
      product: newProduct,
    }
  }

  /**
   * 更新商品
   */
  async update(id: string, updateProductDto: UpdateProductDto) {
    const index = this.products.findIndex(p => p.id === id)
    if (index === -1) {
      throw new NotFoundException('商品不存在')
    }

    this.products[index] = {
      ...this.products[index],
      ...updateProductDto,
      updatedAt: new Date().toISOString(),
    }

    return {
      success: true,
      message: '商品更新成功',
      product: this.products[index],
    }
  }

  /**
   * 刪除商品
   */
  async remove(id: string) {
    const index = this.products.findIndex(p => p.id === id)
    if (index === -1) {
      throw new NotFoundException('商品不存在')
    }

    this.products.splice(index, 1)
    return {
      success: true,
      message: '商品刪除成功',
    }
  }
}
