import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ClientsModule, Transport } from '@nestjs/microservices'

import { AuthController } from './auth/auth.controller'
import { CartController } from './cart/cart.controller'
import { ProductsController } from './products/products.controller'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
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
  controllers: [AuthController, ProductsController, CartController],
})
export class AppModule {}
