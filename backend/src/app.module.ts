import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { SentryModule } from '@sentry/nestjs/setup'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { ProductsModule } from './products/products.module'
import { CartModule } from './cart/cart.module'
import { CouponsModule } from './coupons/coupons.module'
import { OrdersModule } from './orders/orders.module'

@Module({
  imports: [
    SentryModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }), // 自動載入 .env
    // Rate Limiting：全域限流設定
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000, // 時間窗口：60 秒
        limit: 100, // 最多 100 次請求
      },
    ]),
    PrismaModule,
    AuthModule,
    ProductsModule,
    CartModule,
    CouponsModule,
    OrdersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // 全域啟用 Rate Limiting Guard
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
