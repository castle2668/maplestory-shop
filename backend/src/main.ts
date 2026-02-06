import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // 啟用驗證 Pipe（讓 DTO 的 class-validator 生效）
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }))

  // 啟用 Cookie Parser
  app.use(cookieParser())

  // 啟用 CORS（讓前端可以呼叫 API，並允許攜帶 credentials）
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true, // 允許前端攜帶 cookie
  })

  await app.listen(process.env.PORT ?? 3001) // 用 3001 避免跟前端 3000 衝突
}
void bootstrap()
