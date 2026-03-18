# Frontend 技術文件

> MapleStory Shop 前端架構與技術說明文件

## 技術棧

| 技術                    | 版本    | 用途                           |
| ----------------------- | ------- | ------------------------------ |
| Next.js                 | 16.1.6  | App Router 全端框架            |
| React                   | 19.2.4  | UI 函式庫                      |
| TypeScript              | 5.9.3   | 型別系統                       |
| Tailwind CSS            | 4.2.1   | Utility-first CSS 框架         |
| Shadcn UI + Radix UI    | —       | 元件庫（無障礙、可組合）       |
| Lucide React            | —       | 圖示庫                         |
| NextAuth                | 4.24.13 | 認證（Google OAuth）           |
| React Hook Form + Zod   | —       | 表單驗證                       |
| Axios                   | —       | HTTP 客戶端                    |
| i18next + react-i18next | —       | 國際化（目前主要使用繁體中文） |
| Day.js                  | —       | 日期處理                       |
| Swiper                  | —       | 輪播元件                       |
| Sonner                  | —       | Toast 通知                     |
| Sentry                  | —       | 錯誤追蹤與監控                 |

## 目錄結構

```
apps/frontend/src/
├── app/
│   ├── (main)/          # 公開路由組（首頁、商品、購物車、結帳）
│   ├── admin/           # 管理員路由組（商品、訂單、優惠券管理）
│   ├── api/             # Next.js API Routes（代理到後端 NestJS）
│   ├── Providers.tsx    # Context providers wrapper
│   ├── layout.tsx       # Root layout
│   └── globals.css      # Global styles + CSS variables
├── components/
│   ├── shared/          # 共用組件（LoadingOverlay, AlertMessage, Pagination）
│   ├── admin/           # 後台管理組件
│   └── ui/              # Shadcn UI 元件
├── contexts/            # React Context 狀態管理
├── lib/                 # 工具函數與 API 客戶端
└── locales/             # i18n 翻譯檔
```

## 路由系統

採用 Next.js App Router 搭配 Route Groups 組織頁面路由。

### 公開路由組 `(main)`

| 路由           | 說明       |
| -------------- | ---------- |
| `/`            | 首頁       |
| `/category`    | 商品分類頁 |
| `/detail/[id]` | 商品詳情頁 |
| `/cart`        | 購物車頁面 |
| `/checkout`    | 結帳頁面   |
| `/order/[id]`  | 訂單詳情頁 |

### 管理員路由組 `admin`

| 路由              | 說明       |
| ----------------- | ---------- |
| `/admin/products` | 商品管理   |
| `/admin/orders`   | 訂單管理   |
| `/admin/coupons`  | 優惠券管理 |

### API Routes

位於 `app/api/` 下，作為代理層將請求轉發至後端 NestJS 服務，前後端之間不做 snake_case / camelCase 轉換。

## 狀態管理

使用 React Context API 搭配 `useReducer` 管理全域狀態，無需 Redux。所有 Provider 在 `Providers.tsx` 中巢狀組合，頁面透過 `useContext()` 存取。

### AuthContext — 認證狀態

| 狀態 / 方法         | 說明                   |
| ------------------- | ---------------------- |
| `user`              | 當前登入使用者資訊     |
| `loading`           | 認證載入中旗標         |
| `isAuthenticated`   | 是否已通過認證         |
| `loginWithGoogle()` | 觸發 Google OAuth 登入 |
| `logout()`          | 登出                   |

### GlobalContext — 購物車與全域訊息

| 狀態 / 方法       | 說明           |
| ----------------- | -------------- |
| `cart`            | 購物車內容     |
| `messages`        | 全域訊息佇列   |
| `isLoading`       | 全域載入狀態   |
| `getCart()`       | 取得購物車     |
| `addToCart()`     | 加入購物車     |
| `updateQty()`     | 更新商品數量   |
| `removeCart()`    | 移除購物車項目 |
| `addCouponCode()` | 套用優惠券     |

### ProductsContext — 商品狀態

| 狀態 / 方法            | 說明                   |
| ---------------------- | ---------------------- |
| `products`             | 當前頁商品列表         |
| `pagination`           | 分頁資訊               |
| `allProducts`          | 全部商品（管理後台用） |
| `getProducts()`        | 取得商品列表           |
| `getAllProducts(page)` | 取得所有商品（含分頁） |

## 認證流程（前端）

```
使用者點擊登入
    │
    ▼
NextAuth 5.0 Beta + Google Provider 發起 OAuth
    │
    ▼
取得 Google ID Token
    │
    ▼
透過 JWT Callback 發送至後端 /auth/oauth/google
    │
    ▼
後端驗證並回傳 accessToken
    │
    ▼
accessToken 存入 NextAuth Session（session.accessToken）
    │
    ▼
後續請求帶上 Authorization: Bearer {accessToken}
```

**重點說明：**

1. 前端使用 NextAuth 5.0 Beta 的 Google Provider 進行 OAuth 登入。
2. 取得 Google ID Token 後，經由 JWT Callback 傳送至後端 `/auth/oauth/google` 端點。
3. 後端驗證成功後回傳 `accessToken`，存入 NextAuth Session。
4. 所有需認證的 API 請求皆於 Header 附帶 `Authorization: Bearer {accessToken}`。
5. 前端透過 `useSession()` Hook 取得 `session.accessToken` 使用。

## API 呼叫

統一透過 `lib/apiClient.ts` 管理，使用 Axios 實例並設定 `withCredentials: true`。

### 命名規則

所有 API 函數遵循 `api[Action][Resource]` 命名模式：

| 函數名稱                | 說明               |
| ----------------------- | ------------------ |
| `apiGetAllProducts()`   | 取得所有商品       |
| `apiAddCart()`          | 加入購物車         |
| `apiCreateOrder()`      | 建立訂單           |
| `apiAdminGetProducts()` | 管理員取得商品列表 |
| `apiAdminAddCoupon()`   | 管理員新增優惠券   |

## 樣式與主題

- 使用 **Tailwind CSS** 搭配 `globals.css` 中的 CSS Variables 定義主題色。
- 主色調為**楓紅** `#c1170c`（對應 CSS Variable `--primary`）。
- Shadcn UI 元件透過 `className` 搭配 Tailwind Utility Classes 客製化樣式。
- **不使用** `sx` prop。

## 路徑別名

```json
{
  "@/*": "apps/frontend/src/*"
}
```

在 `import` 時使用 `@/` 前綴即可對應至 `apps/frontend/src/` 目錄，例如：

```typescript
import { apiGetAllProducts } from '@/lib/apiClient'
import LoadingOverlay from '@/components/shared/LoadingOverlay'
```

## 環境變數

| 變數                     | 說明                       |
| ------------------------ | -------------------------- |
| `BACKEND_URL`            | 後端 API 網址              |
| `NEXTAUTH_URL`           | 前端網址                   |
| `NEXTAUTH_SECRET`        | NextAuth 加密密鑰          |
| `GOOGLE_CLIENT_ID`       | Google OAuth Client ID     |
| `GOOGLE_CLIENT_SECRET`   | Google OAuth Client Secret |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN（客戶端可見）   |

> **注意：** 需在客戶端使用的環境變數必須加上 `NEXT_PUBLIC_` 前綴。
