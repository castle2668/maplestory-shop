import { Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { MicroserviceOptions, Transport } from '@nestjs/microservices'

import { AppModule } from './app.module'

async function bootstrap() {
  const logger = new Logger('Bootstrap')

  try {
    const app = await NestFactory.createMicroservice<MicroserviceOptions>(
      AppModule,
      {
        transport: Transport.TCP,
        options: {
          host: '0.0.0.0', // 監聽所有網路介面，而不只是 localhost
          port: process.env.AUTH_SERVICE_PORT
            ? parseInt(process.env.AUTH_SERVICE_PORT, 10)
            : 2670,
        },
      }
    )

    await app.listen()
    const configService = app.get(ConfigService)
    const port = configService.get<number>('AUTH_SERVICE_PORT') || 2670
    logger.log(`🚀 Auth Service is listening on port ${port} (TCP)`)
  } catch (error) {
    logger.error('Failed to start Auth Service:', error)
    process.exit(1)
  }
}
bootstrap()
