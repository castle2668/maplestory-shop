# 代碼規範

本文件定義了專案的代碼規範和最佳實踐。

## TypeScript 規範

### 介面定義

```typescript
// 使用 PascalCase 命名介面
interface UserProfile {
  id: string
  name: string
  email: string
  createdAt: Date
  updatedAt: Date
}

// 使用 optional 屬性
interface CreateUserRequest {
  name: string
  email: string
  role?: string
}

// 使用 union types 定義狀態
type LoadingState = 'idle' | 'loading' | 'succeeded' | 'failed'
```

### 類型定義

```typescript
// 使用 type 定義複雜類型
type ApiResponse<T> = {
  data: T
  message: string
  success: boolean
}

// 使用 generic 提高重用性
type PaginatedResponse<T> = {
  items: T[]
  totalCount: number
  pageSize: number
  currentPage: number
}
```

### 枚舉使用

```typescript
// 使用 const enum 提高性能
const enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MANAGER = 'manager',
}

// 使用 as const 定義常量
const API_ENDPOINTS = {
  USERS: '/api/users',
  COMPANIES: '/api/companies',
} as const
```

## React 組件規範

### 函數組件

```typescript
// 使用 React.FC 或直接定義
interface Props {
  title: string
  onClose: () => void
  children?: React.ReactNode
}

const DialogComponent: React.FC<Props> = ({ title, onClose, children }) => {
  return (
    <Dialog open onClose={onClose}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>{children}</DialogContent>
    </Dialog>
  )
}

// 或者
const DialogComponent = ({ title, onClose, children }: Props) => {
  // 組件邏輯
}
```

### Hooks 使用

```typescript
// 自定義 hooks 使用 use 前綴
const useUserProfile = (userId: string) => {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 獲取用戶資料的邏輯
  }, [userId])

  return { profile, loading }
}

// 使用 useCallback 優化性能
const handleSubmit = useCallback(
  (data: FormData) => {
    // 提交邏輯
  },
  [dependencies]
)
```

### 狀態管理

```typescript
// Redux Toolkit slice 規範
const userSlice = createSlice({
  name: 'user',
  initialState: {
    profile: null as UserProfile | null,
    loading: false,
    error: null as string | null,
  },
  reducers: {
    setProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
  },
})
```

## 文件命名和組織

### 文件命名

- 組件文件：`PascalCase.tsx`
- 工具函數：`camelCase.ts`
- 常量文件：`constants.ts`
- 介面定義：`interface.ts` 或 `types.ts`
- 測試文件：`fileName.test.ts`

### 目錄結構

```text
src/features/user-management/
├── components/
│   ├── UserList.tsx
│   ├── UserDialog.tsx
│   └── UserForm.tsx
├── store/
│   ├── userSlice.ts
│   └── userSlice.test.ts
├── hooks/
│   └── useUserForm.ts
├── utils/
│   └── userValidation.ts
├── constants.ts
├── interface.ts
└── index.ts
```

## Material-UI 使用規範

### 主題使用

```typescript
// 使用主題變數
const StyledCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(2),
  marginBottom: theme.spacing(1),
  backgroundColor: theme.palette.background.paper,
}))

// 使用 sx prop
<Box
  sx={{
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    p: 2,
  }}
>
```

### 組件自定義

```typescript
// 使用 styled 創建自定義組件
const CustomButton = styled(Button)(({ theme }) => ({
  textTransform: 'none',
  borderRadius: theme.shape.borderRadius * 2,
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
}))
```

## API 和數據處理

### RTK Query 使用

```typescript
// API 定義
export const userApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getUsers: builder.query<User[], GetUsersRequest>({
      query: params => ({
        url: '/users',
        params,
      }),
      providesTags: ['User'],
    }),
    createUser: builder.mutation<User, CreateUserRequest>({
      query: body => ({
        url: '/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User'],
    }),
  }),
})

export const { useGetUsersQuery, useCreateUserMutation } = userApi
```

### 錯誤處理

```typescript
// 統一的錯誤處理
const handleApiError = (error: any) => {
  if (error.status === 401) {
    // 處理未授權
  } else if (error.status === 403) {
    // 處理禁止訪問
  } else {
    // 其他錯誤
  }
}
```

## 國際化規範

### 翻譯 key 命名

```typescript
// 使用分層結構
const t = useTranslation()

// 頁面級別
t('DASHBOARD.TITLE')
t('DASHBOARD.SUBTITLE')

// 組件級別
t('COMPONENTS.DIALOG.CONFIRM')
t('COMPONENTS.DIALOG.CANCEL')

// 通用消息
t('COMMON.LOADING')
t('COMMON.ERROR')
```

### 翻譯文件結構

```json
{
  "DASHBOARD": {
    "TITLE": "儀表板",
    "SUBTITLE": "能源管理系統"
  },
  "COMPONENTS": {
    "DIALOG": {
      "CONFIRM": "確認",
      "CANCEL": "取消"
    }
  },
  "COMMON": {
    "LOADING": "載入中...",
    "ERROR": "發生錯誤"
  }
}
```

## 性能優化規範

### 組件優化

```typescript
// 使用 React.memo 優化組件
const UserListItem = React.memo(({ user, onEdit }: Props) => {
  return (
    <ListItem>
      <ListItemText primary={user.name} secondary={user.email} />
      <IconButton onClick={() => onEdit(user.id)}>
        <EditIcon />
      </IconButton>
    </ListItem>
  )
})

// 使用 useMemo 優化計算
const filteredUsers = useMemo(() => {
  return users.filter(user => user.name.includes(searchTerm))
}, [users, searchTerm])
```

### 延遲加載

```typescript
// 使用 React.lazy 進行代碼分割
const LazyUserManagement = React.lazy(() =>
  import('./UserManagement').then(module => ({ default: module.UserManagement }))
)

// 使用 Suspense 包裝
<Suspense fallback={<Loading />}>
  <LazyUserManagement />
</Suspense>
```

## 測試規範

### 單元測試

```typescript
// 測試 Redux slice
describe('userSlice', () => {
  it('should set user profile', () => {
    const initialState = { profile: null, loading: false, error: null }
    const user = { id: '1', name: 'John', email: 'john@example.com' }

    const actual = userSlice.reducer(initialState, setProfile(user))

    expect(actual.profile).toEqual(user)
  })
})

// 測試組件
describe('UserList', () => {
  it('should render user list', () => {
    const users = [
      { id: '1', name: 'John', email: 'john@example.com' }
    ]

    render(<UserList users={users} />)

    expect(screen.getByText('John')).toBeInTheDocument()
  })
})
```

### E2E 測試

```typescript
// Playwright 測試
test('should login and navigate to dashboard', async ({ page }) => {
  await page.goto('/login')

  await page.fill('[data-testid="email"]', 'test@example.com')
  await page.fill('[data-testid="password"]', 'password')
  await page.click('[data-testid="login-button"]')

  await expect(page).toHaveURL('/dashboard')
})
```

## 代碼審查要點

### 檢查清單

- [ ] TypeScript 類型定義完整
- [ ] 組件 props 有適當的介面定義
- [ ] 使用了適當的 React hooks
- [ ] 遵循 Material-UI 主題系統
- [ ] 錯誤處理完整
- [ ] 有適當的測試覆蓋
- [ ] 國際化支援完整
- [ ] 性能優化適當
- [ ] 代碼符合 ESLint 規範

### 性能考慮

- 避免不必要的重渲染
- 使用適當的 key 屬性
- 大型列表使用虛擬化
- 圖表組件優化渲染
- 避免在 render 中創建新對象

### 可維護性

- 組件職責單一
- 函數保持純粹
- 避免深度嵌套
- 使用描述性的變數名
- 適當的註釋和文檔
