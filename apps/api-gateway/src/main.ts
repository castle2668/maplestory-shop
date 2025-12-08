import { Logger, ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { json, urlencoded } from 'express'

import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // 添加全局日誌
  const logger = new Logger('Bootstrap')

  // 僅在開發環境中啟用詳細日誌
  if (process.env.NODE_ENV === 'development') {
    logger.debug('開發環境已啟用詳細日誌記錄')
    app.useLogger(logger)
  }

  // 啟用 CORS
  app.enableCors({
    origin: true, // 允許所有來源
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  })

  // 啟用全域驗證管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  )

  // 添加 body-parser 中間件
  app.use(json())
  app.use(urlencoded({ extended: true }))

  // 設置全局前綴
  app.setGlobalPrefix('api')

  // 從 ConfigService 取得配置
  const configService = app.get(ConfigService)
  const port = configService.get<number>('PORT') || 2669

  await app.listen(port)
  Logger.log(`🚀 API Gateway is running on: http://localhost:${port}`)
}

bootstrap()
