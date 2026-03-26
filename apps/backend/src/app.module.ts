import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { LoggerModule } from 'nestjs-pino'
import { SentryModule } from '@sentry/nestjs/setup'
import { z } from 'zod'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { ProductsModule } from './products/products.module'
import { CartModule } from './cart/cart.module'
import { CouponsModule } from './coupons/coupons.module'
import { OrdersModule } from './orders/orders.module'
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware'

const isProduction = process.env.NODE_ENV === 'production'

@Module({
  imports: [
    SentryModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config: Record<string, unknown>) => {
        const schema = z.object({
          DATABASE_URL: z.string(),
          JWT_SECRET: z.string(),
          GOOGLE_CLIENT_ID: z.string(),
          FRONTEND_URL: z.string().default('http://localhost:3000'),
          NODE_ENV: z
            .enum(['development', 'production', 'test'])
            .default('development'),
          PORT: z.coerce.number().default(3001),
          SENTRY_DSN: z.string().optional(),
          STRIPE_SECRET_KEY: z.string(),
          STRIPE_WEBHOOK_SECRET: z.string(),
        })
        return schema.parse(config)
      },
    }),
    // Structured Logging：使用 Pino 進行結構化日誌
    LoggerModule.forRoot({
      pinoHttp: {
        level: isProduction ? 'warn' : 'debug',
        transport: isProduction
          ? undefined
          : {
              target: 'pino-pretty',
              options: {
                colorize: true,
                singleLine: true,
                translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
              },
            },
      },
    }),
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
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*')
  }
}
