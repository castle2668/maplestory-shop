import {
  ExceptionFilter,
  Catch,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import type { ArgumentsHost } from '@nestjs/common'
import { SentryExceptionCaptured } from '@sentry/nestjs'
import { Prisma } from '@prisma/client'
import type { Response } from 'express'

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  @SentryExceptionCaptured()
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()

    let status = HttpStatus.INTERNAL_SERVER_ERROR
    let message: string | string[] = '伺服器內部錯誤'

    // NestJS 內建的 HttpException（含 BadRequest、NotFound 等）
    if (exception instanceof HttpException) {
      status = exception.getStatus()
      const res = exception.getResponse()
      message =
        typeof res === 'string'
          ? res
          : (res as { message: string | string[] }).message
    }
    // Prisma 已知錯誤（如 unique constraint violation）
    else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002': // Unique constraint failed
          status = HttpStatus.CONFLICT
          message = '資料已存在（重複的唯一欄位）'
          break
        case 'P2003': // Foreign key constraint failed
          status = HttpStatus.BAD_REQUEST
          message = '關聯資料不存在（外鍵約束違規）'
          break
        case 'P2014': // Required relation violation
          status = HttpStatus.BAD_REQUEST
          message = '必要的關聯資料缺失'
          break
        case 'P2021': // Table does not exist
          status = HttpStatus.INTERNAL_SERVER_ERROR
          message = '資料表不存在，請聯繫管理員'
          break
        case 'P2022': // Column does not exist
          status = HttpStatus.INTERNAL_SERVER_ERROR
          message = '資料欄位不存在，請聯繫管理員'
          break
        case 'P2025': // Record not found
          status = HttpStatus.NOT_FOUND
          message = '找不到指定資料'
          break
        default:
          this.logger.error(`Prisma error ${exception.code}`, exception.message)
      }
    }
    // 其他未預期的錯誤
    else {
      this.logger.error('Unhandled exception', exception)
    }

    response.status(status).json({
      statusCode: status,
      message,
    })
  }
}
