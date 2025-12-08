import { Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { MicroserviceOptions, Transport } from '@nestjs/microservices'

import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.TCP,
      options: {
        host: 'localhost',
        port: process.env.SHOP_SERVICE_PORT
          ? parseInt(process.env.SHOP_SERVICE_PORT, 10)
          : 3003,
      },
    }
  )
  await app.listen()
  const configService = app.get(ConfigService)
  const port = configService.get<number>('SHOP_SERVICE_PORT') || 3003
  Logger.log(`🚀 Shop Service is listening on port ${port} (TCP)`)
}
bootstrap()
