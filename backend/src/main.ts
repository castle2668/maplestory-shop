import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // 啟用驗證 Pipe（讓 DTO 的 class-validator 生效）
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }))

  // 啟用 CORS（雖然當前架構是 Next.js 伺服器對伺服器請求，CORS 不影響）
  // 但設定 credentials: true 以防未來需要瀏覽器直接呼叫後端
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })

  await app.listen(process.env.PORT ?? 3001) // 用 3001 避免跟前端 3000 衝突
}
void bootstrap()
