# 開發工作流程

本文件定義了在此專案中進行開發的標準工作流程。

## 開發環境設置

### 初始設置

```bash
# 1. 安裝依賴
npm install

# 2. 設置環境變數
cp .env.example .env.local

# 3. 啟動開發服務器
npm run dev
```

### 開發前檢查

```bash
# 檢查代碼品質
npm run lint
npm run format:check

# 運行測試
npm run test
npm run test:e2e
```

## 功能開發流程

### 1. 新功能開發

#### Step 1: 分析和設計

- 理解需求和用戶場景
- 檢查現有類似功能的實現
- 設計組件結構和狀態管理
- 確定 API 需求

#### Step 2: 創建功能模組

```bash
# 創建新的 feature 目錄
mkdir src/features/[feature-name]
mkdir src/features/[feature-name]/components
mkdir src/features/[feature-name]/store
```

#### Step 3: 定義介面和類型

```typescript
// src/features/[feature-name]/interface.ts
export interface FeatureData {
  id: string
  name: string
  // ... 其他屬性
}

export interface FeatureState {
  data: FeatureData[]
  loading: boolean
  error: string | null
}
```

#### Step 4: 創建 Redux Slice

```typescript
// src/features/[feature-name]/store/featureSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { FeatureState } from '../interface'

const initialState: FeatureState = {
  data: [],
  loading: false,
  error: null,
}

export const featureSlice = createSlice({
  name: 'feature',
  initialState,
  reducers: {
    // ... reducers
  },
})
```

#### Step 5: 創建 API 服務

```typescript
// src/services/api/featureApi.ts
import { baseApi } from './baseApi'
import { FeatureData } from '@/features/[feature-name]/interface'

export const featureApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getFeatures: builder.query<FeatureData[], void>({
      query: () => '/features',
    }),
    // ... 其他 endpoints
  }),
})
```

#### Step 6: 創建組件

```typescript
// src/features/[feature-name]/components/FeatureComponent.tsx
import { useTranslation } from 'react-i18next'
import { useFeatureQuery } from '@/services/api/featureApi'

export const FeatureComponent = () => {
  const { t } = useTranslation()
  const { data, isLoading, error } = useFeatureQuery()

  // ... 組件邏輯
}
```

#### Step 7: 添加頁面路由

```typescript
// src/app/feature/page.tsx
import { FeatureComponent } from '@/features/[feature-name]/components/FeatureComponent'

export default function FeaturePage() {
  return <FeatureComponent />
}
```

#### Step 8: 更新選單

```typescript
// src/features/menu/menuData.tsx
// 添加新的選單項到 INITIAL_MENU_DATA
```

#### Step 9: 添加 i18n 支援

```json
// src/i18n/locales/zh-TW.json
{
  "FEATURE": {
    "TITLE": "功能標題",
    "DESCRIPTION": "功能描述"
  }
}
```

### 2. Bug 修復流程

#### Step 1: 重現問題

- 理解 bug 的具體表現
- 確定影響範圍
- 找到相關的組件和狀態

#### Step 2: 定位代碼

- 使用開發者工具調試
- 檢查 Redux 狀態變化
- 查看 API 調用和回應

#### Step 3: 修復和測試

- 實施修復方案
- 運行相關測試
- 確認修復不會影響其他功能

### 3. 重構優化流程

#### Step 1: 評估影響

- 了解重構的影響範圍
- 確定相關的組件和模組
- 制定重構計劃

#### Step 2: 保持向後兼容

- 盡量保持現有 API 介面
- 使用 TypeScript 確保類型安全
- 逐步遷移舊代碼

#### Step 3: 測試和驗證

- 運行完整測試套件
- 手動測試關鍵功能
- 確保性能沒有退化

## 測試策略

### 單元測試

```bash
# 運行所有單元測試
npm run test

# 運行特定測試文件
npm run test -- src/features/auth/store/userSlice.test.ts

# 生成覆蓋率報告
npm run test:coverage
```

### 測試重點

- **業務邏輯**: 工具函數、Redux reducers
- **API 服務**: 請求和回應處理
- **關鍵組件**: 複雜的業務組件

### E2E 測試

```bash
# 運行 E2E 測試
npm run test:e2e

# 調試 E2E 測試
npm run test:e2e:debug
```

## 代碼品質檢查

### 自動化檢查

```bash
# ESLint 檢查
npm run lint

# Prettier 格式化
npm run format

# TypeScript 類型檢查
npx tsc --noEmit
```

### 提交前檢查

- Husky 會在提交前自動運行 lint-staged
- 確保代碼符合規範
- 確保測試通過

## 版本控制

### 分支策略

- `main` - 主分支，穩定版本
- `develop` - 開發分支
- `feature/*` - 功能分支
- `hotfix/*` - 緊急修復分支

### 提交規範

遵循 commitlint 配置：

```text
<type>(<scope>): <subject>

<body>

<footer>
```

示例：

```text
Feat(Views): Add energy consumption dashboard

1. Implement real-time energy monitoring.
2. Add data visualization charts.
3. Integrate with energy API endpoints.
```

### 提交類型

- `Feat` - 新功能
- `Fix` - 修復 bug
- `Refactor` - 重構
- `Style` - 樣式調整
- `Test` - 測試相關
- `Docs` - 文檔更新
- `Chore` - 其他雜務

## 部署流程

### 本地構建測試

```bash
# 構建應用
npm run build

# 啟動生產模式
npm run start
```

### Docker 部署

```bash
# 構建 Docker 映像
npm run docker:build

# 運行容器
npm run docker:run
```

## 性能優化

### 構建優化

- 使用 Turbopack 提升開發體驗
- 優化 bundle 大小
- 實施代碼分割

### 運行時優化

- 使用 React.memo 優化組件渲染
- 實施虛擬化處理大型列表
- 優化圖表渲染性能

### 監控和分析

- 使用 Next.js 內建的性能指標
- 監控 Core Web Vitals
- 分析 bundle 大小和載入時間
