import { Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { MicroserviceOptions, Transport } from '@nestjs/microservices'

import { AppModule } from './app.module'

async function bootstrap() {
  try {
    const app = await NestFactory.createMicroservice<MicroserviceOptions>(
      AppModule,
      {
        transport: Transport.TCP,
        options: {
          host: 'localhost',
          port: process.env.SHOP_SERVICE_PORT
            ? parseInt(process.env.SHOP_SERVICE_PORT, 10)
            : 2671,
        },
      }
    )
    await app.listen()
    const configService = app.get(ConfigService)
    const port = configService.get<number>('SHOP_SERVICE_PORT') || 2671
    Logger.log(`🚀 Shop Service is listening on port ${port} (TCP)`)
  } catch (error) {
    Logger.error('Shop Service 啟動失敗:', error)
    process.exit(1)
  }
}
bootstrap().catch(error => {
  Logger.error('Bootstrap 錯誤:', error)
  process.exit(1)
})
