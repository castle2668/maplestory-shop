import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { CartModule } from './cart/cart.module'
import { CouponsModule } from './coupons/coupons.module'
import { DatabaseModule } from './database/database.module'
import { OrdersModule } from './orders/orders.module'
import { ProductsModule } from './products/products.module'
import { RedisModule } from './redis/redis.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    RedisModule,
    ProductsModule,
    CouponsModule,
    CartModule,
    OrdersModule,
  ],
})
export class AppModule {}
