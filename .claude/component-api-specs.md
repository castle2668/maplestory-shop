# 共用組件與 API Route 規範

## 一、共用組件規範

### 組件分類架構

```text
src/components/
├── shared/     # 業務邏輯相關的可重用組件
├── ui/         # 通用展示型組件
├── core/       # 核心 Provider 和主題設置
└── layouts/    # 佈局組件（導航、側邊欄）
```

### 1. 組件開發規範

#### 1.1 TypeScript 介面定義

```typescript
// 命名規範：{ComponentName}Props
interface ComponentNameProps {
  // 必填屬性優先排列
  requiredProp: string
  onAction: (id: string) => void

  // 選填屬性使用 ? 標記，並提供預設值說明
  optionalProp?: boolean // 預設值: false
  className?: string
  children?: React.ReactNode
}
```

#### 1.2 組件結構模板

```typescript
// 導入順序規範
import React, { useState, useCallback, useMemo } from 'react'
import { Box, Button, TextField } from '@mui/material' // MUI 組件
import { useTranslation } from 'react-i18next' // i18n
import { useAppSelector, useAppDispatch } from '@/lib/hooks' // Redux
import { ComponentIcon } from '@/assets/icons' // 本地圖標
import type { ComponentNameProps } from './interface' // 類型定義

// 組件定義
const ComponentName = (props: ComponentNameProps) => {
  // Props 解構，提供預設值
  const {
    requiredProp,
    optionalProp = false,
    onAction,
    children
  } = props

  // Hooks 使用（按順序排列）
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const currentUser = useAppSelector(state => state.user.currentUser)

  // 狀態定義
  const [localState, setLocalState] = useState<string>('')

  // 事件處理函數（使用 handle 前綴）
  const handleClick = useCallback((id: string) => {
    onAction(id)
  }, [onAction])

  // 計算屬性
  const computedValue = useMemo(() => {
    return expensiveOperation(localState)
  }, [localState])

  // 渲染邏輯
  return (
    <Box sx={{ p: 2 }}>
      {children}
    </Box>
  )
}

export default ComponentName
```

#### 1.3 樣式規範

```typescript
// 使用 MUI sx prop 進行樣式定義
<Box
  sx={{
    // 使用主題間距
    p: 2,      // padding: theme.spacing(2)
    mb: 1.5,   // marginBottom: theme.spacing(1.5)

    // 使用主題顏色
    color: 'primary.main',
    backgroundColor: 'background.paper',

    // 響應式設計
    width: {
      xs: '100%',      // 手機
      sm: '50%',       // 平板
      md: '33.33%'     // 桌面
    },

    // 條件樣式
    ...(isActive && {
      borderColor: 'primary.main',
      borderWidth: 2
    })
  }}
>
```

#### 1.4 事件處理規範

```typescript
// 事件類型明確定義
import { SelectChangeEvent } from '@mui/material/Select'
import { MouseEvent, ChangeEvent } from 'react'

// 事件處理函數命名
const handleSelectChange = (event: SelectChangeEvent) => {
  const value = event.target.value
  // 處理邏輯
}

const handleButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
  event.stopPropagation() // 阻止事件冒泡
  // 處理邏輯
}

// 防抖處理
const handleSearch = useMemo(
  () =>
    debounce((value: string) => {
      onSearch(value)
    }, 1000),
  [onSearch]
)
```

### 2. 共用組件類型

#### 2.1 表單控件組件

- **命名規範**: `{Type}Field` 或 `{Type}Input`
- **必備功能**:
  - 受控組件模式
  - 錯誤狀態顯示
  - 禁用狀態支持
  - 國際化標籤

```typescript
interface FieldProps {
  value: string | number
  onChange: (value: string | number) => void
  error?: boolean
  helperText?: string
  disabled?: boolean
  label?: string
  required?: boolean
}
```

#### 2.2 選擇器組件

- **命名規範**: `{Type}Select` 或 `{Type}Menu`
- **必備功能**:
  - 選項數據載入
  - 清除功能
  - 多選支持（可選）
  - 搜索過濾（可選）

```typescript
interface SelectProps<T> {
  value: T | T[]
  onChange: (value: T | T[]) => void
  options: Array<{ label: string; value: T }>
  multiple?: boolean
  clearable?: boolean
  searchable?: boolean
}
```

#### 2.3 對話框組件

- **命名規範**: `{Action}Dialog`
- **必備功能**:
  - 開關狀態控制
  - 確認/取消操作
  - 載入狀態
  - 表單驗證（編輯類）

```typescript
interface DialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  loading?: boolean
  title?: string
  content?: React.ReactNode
}
```

#### 2.4 數據展示組件

- **命名規範**: `{Type}Card`、`{Type}List`
- **必備功能**:
  - 數據載入狀態
  - 空狀態處理
  - 錯誤狀態處理
  - 分頁（列表類）

### 3. 國際化規範

```typescript
// 使用 useTranslation hook
const { t } = useTranslation()

// 翻譯鍵命名規範
// 格式: {模組}.{功能}.{文本類型}
t('COMMON.SAVE') // 通用文本
t('ENERGY_REVIEW.OBJECTIVE.TITLE') // 模組特定文本
t('ERROR.FIELD_REQUIRED') // 錯誤信息

// 動態參數
t('MESSAGE.ITEMS_SELECTED', { count: selectedItems.length })
```

### 4. 性能優化規範

```typescript
// 1. 使用 React.memo 優化純展示組件
export default React.memo(ComponentName)

// 2. 使用 useCallback 優化事件處理函數
const handleClick = useCallback((id: string) => {
  // 處理邏輯
}, [依賴項])

// 3. 使用 useMemo 優化計算開銷
const expensiveValue = useMemo(() => {
  return calculateExpensiveValue(data)
}, [data])

// 4. 條件渲染優化
{showComponent && <ExpensiveComponent />}

// 5. 列表渲染優化
{items.map(item => (
  <ListItem key={item.id} {...item} />
))}
```

## 二、API Route 規範

### 1. 路由結構規範

```text
src/app/api/
├── auth/               # 認證相關
├── [resource]/         # 資源 CRUD
├── _utils/             # 共用工具
└── special-features/   # 特殊功能
```

### 2. API Route 實作模板

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { fetchWithHeaders } from '@/app/api/_utils/fetchWithHeaders'

const BACKEND_API_URL = `${process.env.NEXT_PUBLIC_API_URL}/microgrid/api/v1`

// GET 請求處理
export async function GET(req: NextRequest) {
  try {
    // 1. 參數提取與驗證
    const url = new URL(req.url)
    const page = url.searchParams.get('page') || '1'
    const limit = url.searchParams.get('limit') || '10'

    // 2. 建構後端 API URL
    const apiUrl = new URL(`${BACKEND_API_URL}/resources`)
    apiUrl.searchParams.set('page', page)
    apiUrl.searchParams.set('limit', limit)

    // 3. 發送請求（自動處理認證和租戶標頭）
    const response = await fetchWithHeaders(apiUrl.toString(), req, {
      method: 'GET',
    })

    // 4. 處理響應
    const data = await response.json()

    // 5. 錯誤處理
    if (!response.ok) {
      return NextResponse.json(
        { error: '後端 API 失敗', details: data },
        { status: response.status }
      )
    }

    // 6. 成功響應
    return NextResponse.json(data)
  } catch (error) {
    console.error('API Route Error:', error)
    return NextResponse.json({ error: '內部伺服器錯誤' }, { status: 500 })
  }
}

// POST 請求處理
export async function POST(req: NextRequest) {
  try {
    // 1. 檢查 Content-Type
    const contentType = req.headers.get('content-type') || ''

    // 2. 處理不同類型的請求體
    let body
    if (contentType.includes('multipart/form-data')) {
      body = await req.formData()
    } else {
      body = await req.json()

      // 3. 參數驗證
      if (!body.requiredField) {
        return NextResponse.json(
          { error: '缺少必要欄位: requiredField' },
          { status: 400 }
        )
      }
    }

    // 4. 轉發請求
    const response = await fetchWithHeaders(
      `${BACKEND_API_URL}/resources`,
      req,
      {
        method: 'POST',
        body: contentType.includes('multipart/form-data')
          ? body
          : JSON.stringify(body),
      }
    )

    // 5. 處理響應
    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: '後端 API 失敗', details: data },
        { status: response.status }
      )
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error('API Route Error:', error)
    return NextResponse.json({ error: '內部伺服器錯誤' }, { status: 500 })
  }
}

// PUT 請求處理
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()

    const response = await fetchWithHeaders(
      `${BACKEND_API_URL}/resources/${params.id}`,
      req,
      {
        method: 'PUT',
        body: JSON.stringify(body),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: '後端 API 失敗', details: data },
        { status: response.status }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('API Route Error:', error)
    return NextResponse.json({ error: '內部伺服器錯誤' }, { status: 500 })
  }
}

// DELETE 請求處理
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const response = await fetchWithHeaders(
      `${BACKEND_API_URL}/resources/${params.id}`,
      req,
      {
        method: 'DELETE',
      }
    )

    if (!response.ok) {
      const data = await response.json()
      return NextResponse.json(
        { error: '後端 API 失敗', details: data },
        { status: response.status }
      )
    }

    return NextResponse.json({ message: '刪除成功' })
  } catch (error) {
    console.error('API Route Error:', error)
    return NextResponse.json({ error: '內部伺服器錯誤' }, { status: 500 })
  }
}
```

### 3. 錯誤處理規範

```typescript
// 統一錯誤響應格式
interface ErrorResponse {
  error: string      // 錯誤信息（中文）
  details?: any      // 詳細錯誤信息（可選）
  code?: string      // 錯誤代碼（可選）
}

// 錯誤處理模式
// 400 - 請求錯誤
if (!requiredParam) {
  return NextResponse.json(
    { error: '缺少必要參數' },
    { status: 400 }
  )
}

// 401 - 未授權
if (!accessToken) {
  return NextResponse.json(
    { error: '未授權' },
    { status: 401 }
  )
}

// 403 - 無權限
if (!hasPermission) {
  return NextResponse.json(
    { error: '無權限執行此操作' },
    { status: 403 }
  )
}

// 404 - 資源不存在
if (!resource) {
  return NextResponse.json(
    { error: '資源不存在' },
    { status: 404 }
  )
}

// 500 - 伺服器錯誤
catch (error) {
  console.error('API Route Error:', error)
  return NextResponse.json(
    { error: '內部伺服器錯誤' },
    { status: 500 }
  )
}
```

### 4. 特殊功能實作

#### 4.1 Server-Sent Events (SSE)

```typescript
export async function GET(req: NextRequest) {
  // 設置 SSE 標頭
  const headers = new Headers({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  })

  // 建立可讀流
  const stream = new ReadableStream({
    async start(controller) {
      // 心跳機制
      const heartbeat = setInterval(() => {
        controller.enqueue('data: heartbeat\n\n')
      }, 20000)

      try {
        // SSE 邏輯
        while (true) {
          const data = await fetchData()
          controller.enqueue(`data: ${JSON.stringify(data)}\n\n`)
          await sleep(1000)
        }
      } catch (error) {
        clearInterval(heartbeat)
        controller.close()
      }
    },
  })

  return new Response(stream, { headers })
}
```

#### 4.2 文件上傳處理

```typescript
export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File

  if (!file) {
    return NextResponse.json({ error: '未提供文件' }, { status: 400 })
  }

  // 轉發到後端
  const backendFormData = new FormData()
  backendFormData.append('file', file)

  const response = await fetchWithHeaders(`${BACKEND_API_URL}/upload`, req, {
    method: 'POST',
    body: backendFormData,
  })

  // 處理響應...
}
```

### 5. fetchWithHeaders 工具說明

`fetchWithHeaders` 是一個核心工具函數，自動處理：

1. **認證令牌提取**: 從 NextAuth session 獲取 access token
2. **多租戶標頭**: 自動添加 `x-tenant-domain` 和 `x-current-company`
3. **Content-Type 處理**: 自動處理 JSON 和 FormData
4. **錯誤處理**: 統一的認證錯誤處理

使用注意事項：

- 所有需要認證的 API 都應使用此函數
- 自動返回 401 如果沒有 access token
- 自動返回 400 如果缺少必要的 `x-current-company` 標頭

### 6. 最佳實踐

1. **保持簡單**: API Routes 主要作為代理層，避免複雜業務邏輯
2. **錯誤日誌**: 使用 `console.error` 記錄詳細錯誤信息
3. **類型安全**: 使用 TypeScript 定義請求和響應類型
4. **統一格式**: 保持錯誤信息格式一致（中文）
5. **性能考慮**: 避免在 API Route 中進行大量計算
6. **安全考慮**: 永遠不要在響應中暴露敏感信息

## 三、測試規範

### 組件測試

```typescript
import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import ComponentName from './ComponentName'

describe('ComponentName', () => {
  it('應該正確渲染', () => {
    render(<ComponentName requiredProp="test" />)
    expect(screen.getByText('test')).toBeInTheDocument()
  })

  it('應該處理點擊事件', () => {
    const handleClick = vi.fn()
    render(<ComponentName onAction={handleClick} />)

    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalled()
  })
})
```

### API Route 測試

```typescript
import { GET } from './route'
import { NextRequest } from 'next/server'

describe('API Route', () => {
  it('應該返回數據', async () => {
    const req = new NextRequest('http://localhost/api/test')
    const response = await GET(req)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toHaveProperty('result')
  })
})
```

## 四、文檔維護

1. **組件文檔**: 每個共用組件應包含使用示例
2. **API 文檔**: 記錄請求/響應格式和錯誤代碼
3. **更新時機**: 新增功能或重大修改時更新
4. **版本記錄**: 在提交信息中說明規範變更

## 五、共用 Hook 規範

### 1. Hook 分類與命名

#### 1.1 命名規範

- **自定義 Hook**: `use` + `PascalCase` 描述功能
- **Redux Hook**: `useApp` + 功能名稱
- **頁面級 Hook**: `usePage` + 功能名稱

```typescript
// ✅ 正確命名
usePagePermissions() // 頁面權限
useAppSelector() // Redux 選擇器
useSSEConnection() // SSE 連接管理
useTargetFormState() // 特定功能狀態

// ❌ 錯誤命名
getPermissions() // 缺少 use 前綴
UsePageTitle() // 大寫 U
use_page_title() // 使用底線
```

#### 1.2 Hook 分類

```text
src/lib/hooks/
├── hooks.ts              # Redux 基礎 hooks
├── usePagePermissions.ts # 權限相關
├── usePageTitle.ts       # 頁面標題
└── useSSEConnection.ts   # 特殊功能

src/features/*/hooks/     # 功能模組專用 hooks
```

### 2. Hook 開發規範

#### 2.1 基礎 Hook 模板

```typescript
import { useState, useEffect, useCallback, useMemo } from 'react'
import { useAppSelector, useAppDispatch } from '@/lib/hooks'

// Hook 參數介面
interface UseCustomHookParams {
  initialValue?: string
  onUpdate?: (value: string) => void
  autoFetch?: boolean
}

// Hook 返回值介面
interface UseCustomHookReturn {
  value: string
  loading: boolean
  error: Error | null
  updateValue: (newValue: string) => void
  refetch: () => Promise<void>
}

// Hook 實作
export const useCustomHook = (
  params: UseCustomHookParams = {}
): UseCustomHookReturn => {
  const { initialValue = '', onUpdate, autoFetch = true } = params

  // Redux 整合
  const dispatch = useAppDispatch()
  const reduxState = useAppSelector(state => state.feature.data)

  // 本地狀態
  const [value, setValue] = useState(initialValue)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // 記憶化計算
  const computedValue = useMemo(() => {
    return expensiveComputation(value)
  }, [value])

  // 回調函數
  const updateValue = useCallback(
    (newValue: string) => {
      setValue(newValue)
      onUpdate?.(newValue)
    },
    [onUpdate]
  )

  const refetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchData()
      setValue(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }, [])

  // 副作用
  useEffect(() => {
    if (autoFetch) {
      refetch()
    }
  }, [autoFetch, refetch])

  // 清理函數
  useEffect(() => {
    return () => {
      // 清理邏輯
    }
  }, [])

  return {
    value,
    loading,
    error,
    updateValue,
    refetch,
  }
}
```

#### 2.2 權限相關 Hook

```typescript
// 頁面權限檢查
export const usePagePermissions = (): PermissionState => {
  const pathname = usePathname()
  const availableModules = useAppSelector(
    state => state.permission.availableModules
  )

  // 從路徑解析模組
  const moduleKey = useMemo(() => {
    return parseModuleFromPath(pathname)
  }, [pathname])

  // 計算權限
  const permissions = useMemo(() => {
    const module = availableModules.find(m => m.key === moduleKey)
    return {
      canExport: module?.canExport ?? false,
      isReadOnly: module?.permission === 'read',
      canManage: module?.permission === 'manage',
    }
  }, [availableModules, moduleKey])

  return permissions
}
```

#### 2.3 表單狀態 Hook

```typescript
interface FormState<T> {
  data: T
  errors: Partial<Record<keyof T, string>>
  touched: Partial<Record<keyof T, boolean>>
  isDirty: boolean
}

export const useFormState = <T extends object>(initialData: T) => {
  const [formState, setFormState] = useState<FormState<T>>({
    data: initialData,
    errors: {},
    touched: {},
    isDirty: false,
  })

  const updateField = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      setFormState(prev => ({
        ...prev,
        data: { ...prev.data, [field]: value },
        touched: { ...prev.touched, [field]: true },
        isDirty: true,
      }))
    },
    []
  )

  const getChangedFields = useCallback(() => {
    const changes: Partial<T> = {}
    Object.keys(formState.data).forEach(key => {
      if (formState.data[key] !== initialData[key]) {
        changes[key] = formState.data[key]
      }
    })
    return changes
  }, [formState.data, initialData])

  const reset = useCallback(() => {
    setFormState({
      data: initialData,
      errors: {},
      touched: {},
      isDirty: false,
    })
  }, [initialData])

  return {
    ...formState,
    updateField,
    getChangedFields,
    reset,
  }
}
```

### 3. Redux Toolkit (RTK) 規範

#### 3.1 Store 配置

```typescript
// src/lib/store.ts
import { configureStore } from '@reduxjs/toolkit'
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist'

// 持久化配置
const persistConfig = {
  key: 'root',
  storage: createWebStorage('local'),
  whitelist: ['user', 'permission'], // 僅持久化指定 slice
  blacklist: ['loading', 'snackbar'], // 排除暫時狀態
}

// Store 配置
export const makeStore = () => {
  return configureStore({
    reducer: {
      // 持久化 reducer
      user: persistReducer(userPersistConfig, userSlice.reducer),
      permission: persistReducer(
        permissionPersistConfig,
        permissionSlice.reducer
      ),

      // 非持久化 reducer
      loading: loadingSlice.reducer,
      snackbar: snackbarSlice.reducer,
      menu: menuSlice.reducer,

      // RTK Query reducer
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }).concat(baseApi.middleware),
  })
}

// 類型導出
export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
```

#### 3.2 Slice 開發規範

```typescript
// src/features/[feature]/store/featureSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/lib/store'

// 狀態介面定義
interface FeatureState {
  data: FeatureData | null
  loading: boolean
  error: string | null
  filters: FilterState
}

// 初始狀態
const initialState: FeatureState = {
  data: null,
  loading: false,
  error: null,
  filters: {
    search: '',
    status: 'all',
  },
}

// 異步 Thunk
export const fetchFeatureData = createAsyncThunk(
  'feature/fetchData',
  async (params: FetchParams, { rejectWithValue }) => {
    try {
      const response = await api.getFeatureData(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// Slice 定義
const featureSlice = createSlice({
  name: 'feature',
  initialState,
  reducers: {
    // 同步 actions
    setFilter: (state, action: PayloadAction<Partial<FilterState>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearData: state => {
      state.data = null
      state.error = null
    },
    updateItem: (state, action: PayloadAction<UpdatePayload>) => {
      if (state.data) {
        const index = state.data.items.findIndex(
          item => item.id === action.payload.id
        )
        if (index !== -1) {
          state.data.items[index] = {
            ...state.data.items[index],
            ...action.payload.updates,
          }
        }
      }
    },
  },
  extraReducers: builder => {
    builder
      // 處理異步 thunk
      .addCase(fetchFeatureData.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchFeatureData.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchFeatureData.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

// Action 導出
export const { setFilter, clearData, updateItem } = featureSlice.actions

// Selector 導出
export const selectFeatureData = (state: RootState) => state.feature.data
export const selectFeatureLoading = (state: RootState) => state.feature.loading
export const selectFeatureFilters = (state: RootState) => state.feature.filters

// Reducer 導出
export default featureSlice.reducer
```

#### 3.3 RTK Query API 規範

```typescript
// src/services/api/featureApi.ts
import { baseApi } from './baseApi'
import type {
  FeatureResponse,
  CreateFeatureRequest,
  UpdateFeatureRequest,
  FeatureListParams,
} from '../types'

export const featureApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // Query endpoints
    getFeatureList: builder.query<FeatureResponse, FeatureListParams>({
      query: params => ({
        url: '/features',
        method: 'GET',
        params: {
          page: params.page,
          limit: params.limit,
          search: params.search,
          ...params.filters,
        },
      }),
      // 提供標籤用於緩存失效
      providesTags: (result, error, arg) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: 'Feature' as const,
                id,
              })),
              { type: 'Feature', id: 'LIST' },
            ]
          : [{ type: 'Feature', id: 'LIST' }],
      // 轉換響應
      transformResponse: (response: ApiWrapper<FeatureResponse>) =>
        response.data,
    }),

    getFeatureById: builder.query<Feature, string>({
      query: id => `/features/${id}`,
      providesTags: (result, error, id) => [{ type: 'Feature', id }],
    }),

    // Mutation endpoints
    createFeature: builder.mutation<Feature, CreateFeatureRequest>({
      query: body => ({
        url: '/features',
        method: 'POST',
        body,
      }),
      // 使緩存失效
      invalidatesTags: [{ type: 'Feature', id: 'LIST' }],
    }),

    updateFeature: builder.mutation<Feature, UpdateFeatureRequest>({
      query: ({ id, ...body }) => ({
        url: `/features/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Feature', id },
        { type: 'Feature', id: 'LIST' },
      ],
    }),

    deleteFeature: builder.mutation<void, string>({
      query: id => ({
        url: `/features/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Feature', id },
        { type: 'Feature', id: 'LIST' },
      ],
    }),

    // 文件上傳
    uploadFeatureImage: builder.mutation<UploadResponse, FormData>({
      query: formData => ({
        url: '/features/upload',
        method: 'POST',
        body: formData,
        // 不設置 Content-Type，讓瀏覽器自動設置
        headers: {},
      }),
    }),
  }),
  overrideExisting: true,
})

// Hook 導出
export const {
  useGetFeatureListQuery,
  useLazyGetFeatureListQuery,
  useGetFeatureByIdQuery,
  useCreateFeatureMutation,
  useUpdateFeatureMutation,
  useDeleteFeatureMutation,
  useUploadFeatureImageMutation,
} = featureApi
```

#### 3.4 Base API 配置

```typescript
// src/services/api/baseApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { getSession } from 'next-auth/react'
import { Mutex } from 'async-mutex'

// 創建 mutex 實例防止並發 token 刷新
const mutex = new Mutex()

// Base Query 配置
const baseQuery = fetchBaseQuery({
  baseUrl: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
  prepareHeaders: async (headers, { getState }) => {
    const state = getState() as RootState

    // 獲取認證 token
    const session = await getSession()
    if (session?.accessToken) {
      headers.set('Authorization', `Bearer ${session.accessToken}`)
    }

    // 多租戶標頭
    const currentCompany = state.permission.currentCompany
    if (currentCompany) {
      headers.set('x-current-company', currentCompany.id)
    }

    // 租戶域名
    if (typeof window !== 'undefined') {
      headers.set('x-tenant-domain', window.location.hostname.split('.')[0])
    }

    return headers
  },
})

// 包含自動 token 刷新的 base query
const baseQueryWithReauth = async (args, api, extraOptions) => {
  // 等待 mutex 釋放
  await mutex.waitForUnlock()

  let result = await baseQuery(args, api, extraOptions)

  // 處理 401 錯誤
  if (result.error && result.error.status === 401) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire()
      try {
        // 嘗試刷新 token
        const refreshResult = await baseQuery(
          { url: '/auth/refresh', method: 'POST' },
          api,
          extraOptions
        )

        if (refreshResult.data) {
          // Token 刷新成功，重試原請求
          result = await baseQuery(args, api, extraOptions)
        } else {
          // Token 刷新失敗，登出
          api.dispatch(logout())
        }
      } finally {
        release()
      }
    } else {
      // 等待其他請求完成 token 刷新
      await mutex.waitForUnlock()
      result = await baseQuery(args, api, extraOptions)
    }
  }

  return result
}

// 創建 API
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['User', 'Company', 'Permission', 'Feature'], // 定義標籤類型
  endpoints: () => ({}),
})
```

### 4. Hook 和 RTK 整合模式

#### 4.1 在組件中使用 RTK Query

```typescript
const FeatureList = () => {
  const [page, setPage] = useState(1)
  const { canExport, isReadOnly } = usePagePermissions()

  // RTK Query hook
  const { data, isLoading, isFetching, error, refetch } =
    useGetFeatureListQuery({
      page,
      limit: 20,
    })

  // Mutation hook
  const [deleteFeature, { isLoading: isDeleting }] = useDeleteFeatureMutation()

  const handleDelete = async (id: string) => {
    try {
      await deleteFeature(id).unwrap()
      // 成功處理
    } catch (error) {
      // 錯誤處理
    }
  }

  // 渲染邏輯
}
```

#### 4.2 自定義 Hook 整合 RTK Query

```typescript
export const useFeatureManagement = () => {
  const dispatch = useAppDispatch()
  const filters = useAppSelector(selectFeatureFilters)

  // RTK Query hooks
  const [trigger, result] = useLazyGetFeatureListQuery()
  const [create] = useCreateFeatureMutation()
  const [update] = useUpdateFeatureMutation()

  // 組合邏輯
  const fetchWithFilters = useCallback(async () => {
    await trigger(filters)
  }, [trigger, filters])

  const createWithNotification = useCallback(
    async (data: CreateFeatureRequest) => {
      try {
        await create(data).unwrap()
        dispatch(showSnackbar({ message: '創建成功', severity: 'success' }))
      } catch (error) {
        dispatch(showSnackbar({ message: '創建失敗', severity: 'error' }))
        throw error
      }
    },
    [create, dispatch]
  )

  return {
    ...result,
    fetchWithFilters,
    createWithNotification,
    filters,
  }
}
```

### 5. 最佳實踐

#### 5.1 Hook 最佳實踐

1. **單一職責**: 每個 hook 專注於一個特定功能
2. **返回值一致**: 使用介面定義返回值結構
3. **錯誤處理**: 提供 error 狀態和 retry 機制
4. **載入狀態**: 提供 loading/fetching 狀態
5. **清理機制**: 在 useEffect 中處理清理邏輯
6. **記憶優化**: 使用 useMemo 和 useCallback 優化性能

#### 5.2 RTK 最佳實踐

1. **標籤系統**: 使用標籤管理緩存失效
2. **樂觀更新**: 使用 optimistic updates 提升體驗
3. **錯誤處理**: 統一的錯誤處理機制
4. **類型安全**: 完整的 TypeScript 類型定義
5. **代碼分割**: 使用 injectEndpoints 實現按需載入
6. **緩存策略**: 合理設置緩存時間和失效策略

#### 5.3 性能考慮

```typescript
// 避免不必要的重新渲染
const selectedData = useAppSelector(
  state => state.feature.items.filter(item => item.selected),
  shallowEqual // 使用淺比較
)

// 使用 RTK Query 的緩存
const { data } = useGetFeatureQuery(id, {
  skip: !id, // 條件查詢
  pollingInterval: 30000, // 輪詢
  refetchOnMountOrArgChange: true, // 掛載時刷新
  refetchOnFocus: true, // 聚焦時刷新
  refetchOnReconnect: true, // 重連時刷新
})
```
