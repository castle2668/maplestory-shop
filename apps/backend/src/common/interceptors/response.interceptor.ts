import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common'
import { Observable } from 'rxjs'
import { map } from 'rxjs/operators'

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  meta?: Record<string, unknown>
}

interface PaginatedResponse {
  data: unknown
  meta: Record<string, unknown>
}

interface MessageResponse {
  message: string
}

function isPaginated(value: object): value is PaginatedResponse {
  return 'data' in value && 'meta' in value
}

function isMessageOnly(value: object): value is MessageResponse {
  return 'message' in value && Object.keys(value).length === 1
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse> {
    return next.handle().pipe(
      map((response: unknown) => {
        if (response === null || response === undefined) {
          return { success: true }
        }

        if (typeof response !== 'object') {
          return { success: true, data: response }
        }

        // 分頁回應：{ data, meta }
        if (isPaginated(response)) {
          return { success: true, data: response.data, meta: response.meta }
        }

        // 純訊息回應：{ message }（僅有 message 一個 key）
        if (isMessageOnly(response)) {
          return { success: true, message: response.message }
        }

        // 其他：包裝為 data
        return { success: true, data: response }
      }),
    )
  }
}
