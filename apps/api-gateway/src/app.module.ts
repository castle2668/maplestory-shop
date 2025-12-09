import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ClientsModule, Transport } from '@nestjs/microservices'
import { PassportModule } from '@nestjs/passport'

import { AuthController } from './auth/auth.controller'
import { AuthService } from './auth/auth.service'
import { JwtStrategy } from './auth/strategies/jwt.strategy'
import { LocalStrategy } from './auth/strategies/local.strategy'
import { CartController } from './cart/cart.controller'
import { AdminCouponsController } from './coupons/admin-coupons.controller'
import { AdminOrdersController } from './orders/admin-orders.controller'
import { OrdersController } from './orders/orders.controller'
import { ProductsController } from './products/products.controller'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PassportModule,
    ClientsModule.registerAsync([
      {
        name: 'AUTH_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('AUTH_SERVICE_HOST') || 'localhost',
            port: configService.get<number>('AUTH_SERVICE_PORT') || 2670,
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'SHOP_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('SHOP_SERVICE_HOST') || 'localhost',
            port: configService.get<number>('SHOP_SERVICE_PORT') || 2671,
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [
    AuthController,
    ProductsController,
    CartController,
    OrdersController,
    AdminOrdersController,
    AdminCouponsController,
  ],
  providers: [AuthService, JwtStrategy, LocalStrategy],
})
export class AppModule {}
