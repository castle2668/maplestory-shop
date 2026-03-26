import './instrument'
import { NestFactory } from '@nestjs/core'
import { ValidationPipe, VersioningType } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { Logger } from 'nestjs-pino'
import helmet from 'helmet'
import { AppModule } from './app.module'
import { HttpExceptionFilter } from './common/filters/http-exception.filter'
import { ResponseInterceptor } from './common/interceptors/response.interceptor'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    rawBody: true, // Stripe Webhook 簽名驗證需要原始 body
  })

  // 使用 Pino 作為應用程式日誌（替代預設的 ConsoleLogger）
  app.useLogger(app.get(Logger))

  // Security headers（防 clickjacking、MIME sniffing 等常見攻擊）
  app.use(helmet())

  // API 版本控制（URI 前綴: /v1/products, /v1/cart ...）
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  })

  // 啟用驗證 Pipe（讓 DTO 的 class-validator 生效）
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }))

  // 全域 Response Interceptor（統一成功回應格式：{ success, data, message?, meta? }）
  app.useGlobalInterceptors(new ResponseInterceptor())

  // 全域 Exception Filter（統一錯誤回應格式：{ success: false, message }）
  app.useGlobalFilters(new HttpExceptionFilter())

  // Swagger API 文件（開發環境）
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('MapleStory Shop API')
      .setDescription('MapleStory Shop 電商後端 API')
      .setVersion('1.0')
      .addBearerAuth()
      .build()
    const document = SwaggerModule.createDocument(app, config)
    SwaggerModule.setup('api-docs', app, document)
  }

  // 啟用 CORS（雖然當前架構是 Next.js 伺服器對伺服器請求，CORS 不影響）
  // 但設定 credentials: true 以防未來需要瀏覽器直接呼叫後端
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })

  // 啟用 Graceful Shutdown（讓 NestJS 在關閉時觸發 onModuleDestroy 等 lifecycle hooks）
  app.enableShutdownHooks()

  await app.listen(process.env.PORT ?? 3001)
}
void bootstrap()
