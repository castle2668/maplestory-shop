import { Global, Logger, Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'

import { Cart } from '../cart/entities/cart.entity'
import { Coupon } from '../coupons/entities/coupon.entity'
import { Order } from '../orders/entities/order.entity'
import { Product } from '../products/entities/product.entity'

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('DatabaseModule')
        const config = {
          type: 'postgres' as const,
          host: configService.get<string>('DB_HOST') || 'localhost',
          port: configService.get<number>('DB_PORT') || 5432,
          username: configService.get<string>('DB_USERNAME') || 'postgres',
          password: configService.get<string>('DB_PASSWORD') || 'postgres',
          database:
            configService.get<string>('DB_DATABASE') || 'maplestory_shop',
          entities: [Product, Cart, Coupon, Order],
          synchronize: configService.get<string>('NODE_ENV') === 'development', // 開發環境自動同步建立表
          logging: configService.get<string>('NODE_ENV') === 'development',
        }
        logger.log(
          `正在連接到資料庫: ${config.host}:${config.port}/${config.database}`
        )
        return config
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
