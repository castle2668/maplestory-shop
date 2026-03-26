import { Injectable, NestMiddleware } from '@nestjs/common'
import { randomUUID } from 'node:crypto'
import type { Request, Response, NextFunction } from 'express'

const CORRELATION_ID_HEADER = 'x-correlation-id'

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const correlationId =
      (req.headers[CORRELATION_ID_HEADER] as string) || randomUUID()

    // 設定到 request header，讓後續 handler 可以存取
    req.headers[CORRELATION_ID_HEADER] = correlationId

    // 設定到 response header，讓前端可以追蹤
    res.setHeader(CORRELATION_ID_HEADER, correlationId)

    // 將 correlation ID 附加到 pino logger context（pino-http 會自動使用 req.id）
    req.id = correlationId

    next()
  }
}
