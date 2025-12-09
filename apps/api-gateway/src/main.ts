import { Logger, ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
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

  // 設置 Swagger 文檔
  const config = new DocumentBuilder()
    .setTitle('MapleStory Shop API')
    .setDescription('楓之谷電子商務網站 API 文檔')
    .setVersion('2.1.0')
    .addTag('products', '商品相關 API')
    .addTag('auth', '認證相關 API')
    .addTag('cart', '購物車相關 API')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: '輸入 JWT token',
        in: 'header',
      },
      'JWT-auth' // 這個名稱用於 @ApiBearerAuth() 裝飾器
    )
    .build()
  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
  })
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'MapleStory Shop API 文檔',
    customCss: '.swagger-ui .topbar { display: none }',
    swaggerOptions: {
      persistAuthorization: true, // 保持授權狀態
    },
  })

  // 從 ConfigService 取得配置
  const configService = app.get(ConfigService)
  const port = configService.get<number>('PORT') || 2669

  await app.listen(port)
  Logger.log(`🚀 API Gateway is running on: http://localhost:${port}`)
  Logger.log(`📚 Swagger 文檔: http://localhost:${port}/api/docs`)
}

bootstrap()
