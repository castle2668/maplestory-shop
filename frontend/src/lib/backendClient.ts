// 後端 API URL（只在伺服器端使用，不會暴露給瀏覽器）
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'
const API_PREFIX = '/v1'

interface FetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  accessToken?: string
}

// 呼叫後端 API 的工具函數
export async function backendFetch<T>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<T> {
  const { method = 'GET', body, accessToken } = options

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  // 設置 Authorization header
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
    throw new Error(error.message || `API Error: ${response.status}`)
  }

  // 處理空回應
  const text = await response.text()
  return (text ? JSON.parse(text) : null) as T
}
