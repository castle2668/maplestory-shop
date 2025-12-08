import { Controller } from '@nestjs/common'
import { MessagePattern, Payload } from '@nestjs/microservices'

import { CreateProductDto, UpdateProductDto } from './dto/product.dto'
import { ProductsService } from './products.service'

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @MessagePattern('products.findAll')
  async findAll(@Payload() data: { page?: number; pageSize?: number }) {
    return this.productsService.findAll(data.page, data.pageSize)
  }

  @MessagePattern('products.findAllProducts')
  async findAllProducts() {
    return this.productsService.findAllProducts()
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
