// 後端 API URL（只在伺服器端使用，不會暴露給瀏覽器）
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'
const API_PREFIX = '/v1'

interface FetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  accessToken?: string
}

// 後端統一回應格式
export interface BackendResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  meta?: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export class BackendError extends Error {
  public readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'BackendError'
    this.status = status
  }
}

export function getErrorStatus(error: unknown): number {
  if (
    error instanceof BackendError &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return error.status
  }
  return 500
}

// 呼叫後端 API 的工具函數（回傳統一格式 { success, data, message?, meta? }）
export async function backendFetch<T = unknown>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<BackendResponse<T>> {
  const { method = 'GET', body, accessToken } = options

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`
  }

  const response = await fetch(`${BACKEND_URL}${API_PREFIX}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    const rawMessage = error.message
    const message = Array.isArray(rawMessage)
      ? rawMessage.join('; ')
      : rawMessage || `API Error: ${response.status}`
    throw new BackendError(message, response.status)
  }

  // 處理空回應
  const text = await response.text()
  return (text ? JSON.parse(text) : { success: true }) as BackendResponse<T>
}
