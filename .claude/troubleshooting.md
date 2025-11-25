# 疑難排解指南

本文件提供常見問題的解決方案和調試技巧。

## 開發環境問題

### Node.js 版本問題

```bash
# 檢查 Node.js 版本
node --version

# 推薦使用 Node.js 20.18.1 或更高版本
# 使用 nvm 管理版本
nvm install 20.18.1
nvm use 20.18.1
```

### 套件安裝問題

```bash
# 清除 npm 快取
npm cache clean --force

# 刪除 node_modules 和 package-lock.json
rm -rf node_modules package-lock.json

# 重新安裝
npm install
```

### 端口占用問題

```bash
# 檢查端口 8080 是否被占用
lsof -i :8080

# 終止占用端口的程序
kill -9 <PID>

# 或使用不同端口
npm run dev -- --port 3001
```

## 構建和部署問題

### TypeScript 編譯錯誤

```bash
# 檢查 TypeScript 錯誤
npx tsc --noEmit

# 常見錯誤：
# 1. 類型定義缺失
npm install --save-dev @types/[package-name]

# 2. 路徑別名問題
# 檢查 tsconfig.json 中的 paths 設置
```

### ESLint 錯誤

```bash
# 自動修復 ESLint 錯誤
npm run lint -- --fix

# 檢查特定文件
npx eslint src/path/to/file.tsx

# 忽略特定規則（謹慎使用）
// eslint-disable-next-line @typescript-eslint/no-explicit-any
```

### 構建失敗

```bash
# 檢查構建錯誤
npm run build

# 常見問題：
# 1. 環境變數缺失
# 2. 靜態分析錯誤
# 3. 記憶體不足
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

## 運行時問題

### Redux 狀態問題

```javascript
// 在瀏覽器開發者工具中檢查 Redux 狀態
// 1. 安裝 Redux DevTools Extension
// 2. 檢查 Actions 和 State 變化

// 調試 Redux 狀態
console.log('Current state:', store.getState())

// 檢查 action dispatch
store.dispatch(action)
```

### API 請求問題

```javascript
// 檢查 network 標籤
// 1. 確認請求 URL 正確
// 2. 檢查請求標頭
// 3. 確認回應狀態碼

// 調試 RTK Query
const { data, error, isLoading } = useGetUsersQuery()
console.log('API Debug:', { data, error, isLoading })
```

### 組件渲染問題

```javascript
// 使用 React DevTools
// 1. 檢查組件 props 和 state
// 2. 查看組件重渲染次數
// 3. 使用 Profiler 分析性能

// 調試組件渲染
useEffect(() => {
  console.log('Component rendered with props:', props)
}, [props])
```

## 常見錯誤和解決方案

### 1. Hydration 錯誤

```typescript
// 錯誤：Hydration failed because the initial UI does not match
// 原因：服務器端和客戶端渲染不一致

// 解決方案：
// 1. 確保初始狀態一致
// 2. 使用 useEffect 處理客戶端特定邏輯
// 3. 使用 dynamic import 禁用 SSR
const Component = dynamic(() => import('./Component'), { ssr: false })
```

### 2. 記憶體洩漏

```typescript
// 原因：未清理的事件監聽器、計時器等

// 解決方案：
useEffect(() => {
  const handleResize = () => {
    // 處理邏輯
  }

  window.addEventListener('resize', handleResize)

  // 清理函數
  return () => {
    window.removeEventListener('resize', handleResize)
  }
}, [])
```

### 3. 無限重渲染

```typescript
// 原因：useEffect 依賴項問題

// 錯誤示例：
useEffect(() => {
  setData(processData(data))
}, [data, processData]) // processData 每次都是新函數

// 正確示例：
const processData = useCallback(data => {
  // 處理邏輯
}, [])

useEffect(() => {
  setData(processData(data))
}, [data, processData])
```

### 4. 權限檢查問題

```typescript
// 確保權限檢查邏輯正確
const permissions = useSelector(selectPermissions)

// 檢查權限是否正確載入
if (!permissions) {
  return <Loading />
}

// 調試權限
console.log('User permissions:', permissions)
```

### 5. 路由問題

```typescript
// 檢查路由配置
// 1. 確認 page.tsx 文件位置正確
// 2. 檢查動態路由參數
// 3. 確認中間件配置

// 調試路由
console.log('Current route:', window.location.pathname)
```

## 性能問題

### 1. 組件渲染慢

```typescript
// 使用 React.memo 優化
const ExpensiveComponent = React.memo(({ data }) => {
  // 組件邏輯
})

// 使用 useMemo 優化計算
const expensiveValue = useMemo(() => {
  return heavyCalculation(data)
}, [data])
```

### 2. 圖表渲染問題

```typescript
// 優化圖表數據
const chartData = useMemo(() => {
  return data.slice(0, 100) // 限制數據點數量
}, [data])

// 使用虛擬化處理大量數據
import { FixedSizeList } from 'react-window'
```

### 3. 大型列表性能

```typescript
// 使用虛擬化列表
import { FixedSizeList as List } from 'react-window'

const VirtualizedList = ({ items }) => (
  <List
    height={400}
    itemCount={items.length}
    itemSize={50}
  >
    {Row}
  </List>
)
```

## 調試工具和技巧

### 1. 瀏覽器開發者工具

- **Console**: 查看錯誤和日誌
- **Network**: 檢查 API 請求
- **React DevTools**: 檢查組件狀態
- **Redux DevTools**: 檢查狀態變化

### 2. 代碼調試

```typescript
// 使用 debugger 語句
const handleClick = () => {
  debugger // 在這裡暫停執行
  // 處理邏輯
}

// 使用 console.log 調試
console.log('Debug info:', { variable1, variable2 })

// 使用 console.table 顯示數據
console.table(arrayData)
```

### 3. 錯誤邊界

```typescript
// 創建錯誤邊界組件
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong.</h1>
    }

    return this.props.children
  }
}
```

### 4. 性能分析

```typescript
// 使用 React Profiler
import { Profiler } from 'react'

const onRenderCallback = (id, phase, actualDuration) => {
  console.log('Render performance:', { id, phase, actualDuration })
}

<Profiler id="UserList" onRender={onRenderCallback}>
  <UserList />
</Profiler>
```

## 環境特定問題

### 開發環境

```bash
# 熱重載問題
# 1. 檢查 next.config.ts 配置
# 2. 確認文件監聽設置
# 3. 重啟開發服務器

# 快取問題
# 清除 Next.js 快取
rm -rf .next
```

### 生產環境

```bash
# 構建優化
npm run build

# 檢查構建輸出
npm run start

# 分析 bundle 大小
npm install --save-dev @next/bundle-analyzer
```

### Docker 環境

```bash
# 檢查 Docker 設定
docker build -t nextjs-app .

# 調試 Docker 容器
docker run -it --rm nextjs-app sh

# 檢查容器日誌
docker logs <container-id>
```

## 預防性措施

### 1. 代碼品質

- 使用 TypeScript 嚴格模式
- 配置完整的 ESLint 規則
- 實施代碼審查流程
- 編寫單元測試

### 2. 性能監控

- 使用 Core Web Vitals
- 監控 bundle 大小
- 定期性能測試
- 用戶體驗監控

### 3. 錯誤追蹤

- 配置錯誤報告系統
- 實施日誌記錄
- 設置監控告警
- 定期檢查錯誤日誌
