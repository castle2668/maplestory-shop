# Vue 2 到 Next.js + React 遷移說明

## 遷移完成項目

### ✅ 已完成

1. **專案結構**
   - Next.js App Router 結構
   - TypeScript 配置
   - MUI 主題設定

2. **狀態管理**
   - GlobalContext (替代 Vuex global module)
   - ProductsContext (替代 Vuex products module)

3. **API 層**
   - 遷移到 TypeScript
   - 使用 axios 客戶端

4. **組件遷移**
   - Header (使用 MUI AppBar)
   - Footer (使用 MUI Box)
   - Cart (使用 MUI Dialog)
   - AlertMessage (使用 MUI Alert)
   - Pagination (使用 MUI Pagination)

5. **頁面遷移**
   - 前台：首頁、分類、詳情、訂單、結帳、登入
   - 後台：產品管理、訂單管理、優惠券管理

## 需要手動處理的事項

### 1. 圖片資源遷移

需要將 `src/assets/images` 下的所有圖片複製到 `public/images`：

```bash
# 創建目錄
mkdir -p public/images

# 複製圖片
cp -r src/assets/images/* public/images/
```

### 2. 環境變數設定

創建 `.env.local` 檔案：

```env
NEXT_PUBLIC_APIPATH=http://localhost:3000
NEXT_PUBLIC_CUSTOMPATH=your-custom-path
```

### 3. 安裝依賴

```bash
npm install
```

### 4. 執行開發伺服器

```bash
npm run dev
```

## 主要變更

### 路由結構

- Vue Router → Next.js App Router
- 路由檔案位置：`src/app/(main)/` 和 `src/app/(admin)/`

### 狀態管理

- Vuex → React Context API
- `useGlobal()` hook 替代 `mapGetters/mapActions`
- `useProducts()` hook 用於產品相關狀態

### UI 框架

- Bootstrap → Material-UI (MUI)
- 所有組件使用 MUI 組件庫

### 樣式

- SCSS → MUI sx prop + 少量 SCSS
- 自訂樣式使用 MUI theme

## 注意事項

1. **圖片路徑**：所有圖片引用需要從 `/images/` 開始（相對於 public 目錄）
2. **API 路徑**：確保環境變數正確設定
3. **Cookie 處理**：登入 token 仍使用 cookie，但需要在客戶端讀取
4. **表單驗證**：使用 MUI 的 TextField 和手動驗證，替代 vee-validate

## 後續優化建議

1. 添加錯誤邊界 (Error Boundary)
2. 優化圖片載入（使用 Next.js Image 組件）
3. 添加 Loading 狀態的統一處理
4. 考慮使用 React Hook Form 進行表單管理
5. 添加單元測試
