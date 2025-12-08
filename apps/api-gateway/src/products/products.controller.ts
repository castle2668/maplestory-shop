import { Controller, Get, Inject } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { firstValueFrom } from 'rxjs'

@Controller('products')
export class ProductsController {
  constructor(
    @Inject('SHOP_SERVICE') private readonly shopService: ClientProxy
  ) {}

  @Get('all')
  async getAllProducts() {
    const result = await firstValueFrom(
      this.shopService.send('products.findAllProducts', {})
    )
    return result
  }
}
