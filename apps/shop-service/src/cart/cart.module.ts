import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { CouponsModule } from '../coupons/coupons.module'
import { ProductsModule } from '../products/products.module'
import { CartController } from './cart.controller'
import { CartService } from './cart.service'
import { Cart } from './entities/cart.entity'

@Module({
  imports: [
    TypeOrmModule.forFeature([Cart]),
    forwardRef(() => ProductsModule),
    forwardRef(() => CouponsModule),
  ],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}
