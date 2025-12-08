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
    }
  )
  await app.listen()
  const configService = app.get(ConfigService)
  const port = configService.get<number>('AUTH_SERVICE_PORT') || 3002
  Logger.log(`🚀 Auth Service is listening on port ${port} (TCP)`)
}
bootstrap()
