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
        port: process.env.AUTH_SERVICE_PORT
          ? parseInt(process.env.AUTH_SERVICE_PORT, 10)
          : 2670,
      },
    }
  )
  await app.listen()
  const configService = app.get(ConfigService)
  const port = configService.get<number>('AUTH_SERVICE_PORT') || 2670
  Logger.log(`🚀 Auth Service is listening on port ${port} (TCP)`)
}
bootstrap()
