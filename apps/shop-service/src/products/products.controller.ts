import { Controller, Inject } from '@nestjs/common'
import { MessagePattern, Payload } from '@nestjs/microservices'

import { CreateProductDto, UpdateProductDto } from './dto/product.dto'
import { ProductsService } from './products.service'

@Controller()
export class ProductsController {
  constructor(
    @Inject(ProductsService) private readonly productsService: ProductsService
  ) {}

  @MessagePattern('products.findAll')
  async findAll(@Payload() data: { page?: number; pageSize?: number }) {
    return this.productsService.findAll(data.page, data.pageSize)
  }

  @MessagePattern('products.findAllProducts')
  async findAllProducts(@Payload() _data?: unknown) {
    console.log('findAllProducts 被調用')
    console.log('this.productsService:', this.productsService)
    console.log('this:', this)
    try {
      if (!this.productsService) {
        console.error('ProductsService is undefined in findAllProducts')
        return {
          success: false,
          products: [],
          message: 'ProductsService 未正確注入',
        }
      }
      return await this.productsService.findAllProducts()
    } catch (error) {
      console.error('findAllProducts controller error:', error)
      return {
        success: false,
        products: [],
        message: error instanceof Error ? error.message : '取得產品列表失敗',
      }
    }
  }

  @MessagePattern('products.findOne')
  async findOne(@Payload() id: string) {
    return this.productsService.findOne(id)
  }

  @MessagePattern('products.create')
  async create(@Payload() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto)
  }

  @MessagePattern('products.update')
  async update(
    @Payload() data: { id: string; updateProductDto: UpdateProductDto }
  ) {
    return this.productsService.update(data.id, data.updateProductDto)
  }

  @MessagePattern('products.remove')
  async remove(@Payload() id: string) {
    return this.productsService.remove(id)
  }
}
