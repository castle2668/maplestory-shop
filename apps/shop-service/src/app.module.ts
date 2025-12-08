import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { CartModule } from './cart/cart.module'
import { CouponsModule } from './coupons/coupons.module'
import { OrdersModule } from './orders/orders.module'
import { ProductsModule } from './products/products.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ProductsModule,
    OrdersModule,
    CartModule,
    CouponsModule,
  ],
})
export class AppModule {}
