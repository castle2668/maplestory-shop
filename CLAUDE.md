# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MapleStory Shop 是一個全棧電子商務應用，採用 Monorepo 架構，從 Vue.js 遷移至 Next.js + React + NestJS。

**技術棧:**

- Frontend: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS + Shadcn UI + NextAuth
- Backend: NestJS 11 + Prisma ORM + PostgreSQL + Stripe (Test Mode)
- Monorepo: pnpm + TurboRepo（`apps/` + `packages/` 結構）

## Commands

### Development

```bash
# 安裝依賴（必須使用 pnpm）
pnpm install

# 同時啟動前後端開發伺服器
pnpm dev

# 僅前端開發
cd apps/frontend && pnpm dev

# 僅後端開發
cd apps/backend && pnpm dev
```

### Building & Linting

```bash
# 建構前後端專案
pnpm build

# 執行 linting（根目錄統一配置）
pnpm lint

# 前端 TypeScript 類型檢查
cd apps/frontend && pnpm typecheck

# 格式化程式碼
cd apps/frontend && pnpm format  # 或 pnpm format:check
```

### Backend Specific

```bash
cd apps/backend

# 生成 Prisma Client
pnpm prisma generate

# 運行資料庫遷移
pnpm prisma migrate dev

# 部署遷移（生產環境）
pnpm prisma migrate deploy

# Prisma Studio (資料庫 GUI)
pnpm prisma studio

# 運行測試
pnpm test                 # 單元測試
pnpm test:e2e            # E2E 測試
pnpm test:cov            # 測試覆蓋率
```

## Architecture

### Monorepo Structure

```
/
├── apps/
│   ├── frontend/    # Next.js 16 App Router
│   └── backend/     # NestJS 11
├── packages/
│   └── shared-types/  # @maplestory-shop/shared-types（共用 TypeScript interface）
└── ...configs
```

**shared-types 包含:** `IUser`, `IProduct`, `ICoupon`, `ICouponSummary`, `ICartItem`, `ICart`, `IOrderItem`, `IOrder`, `IPagination`, `OrderStatus`

> **命名慣例：** 所有 API 欄位統一使用 camelCase（`originPrice`, `isEnabled`, `finalTotal` 等），前後端無轉換層。

### Frontend Structure

**核心目錄:**

- `apps/frontend/src/app/` - Next.js App Router 路由定義
  - `(main)/` - 公開路由組（首頁、商品、購物車、結帳）
  - `admin/` - 管理員路由組（商品、訂單、優惠券管理）
  - `api/` - Next.js API Routes（代理到後端 NestJS，無 snake_case 轉換）
- `apps/frontend/src/contexts/` - React Context 狀態管理
  - `AuthContext.tsx` - 認證狀態（NextAuth）
  - `GlobalContext.tsx` - 購物車與全域訊息
  - `ProductsContext.tsx` - 商品列表
- `apps/frontend/src/lib/` - 工具函數與 API 客戶端
  - `auth.ts` - NextAuth 配置（Google OAuth）
  - `apiClient.ts` - Axios API 呼叫集合
  - `backendClient.ts` - 後端 Fetch 工具
- `apps/frontend/src/components/` - React 組件
  - `shared/` - 共用組件（LoadingOverlay, AlertMessage, Pagination）
  - `admin/` - 後台管理組件

**路徑別名:** `@/*` → `apps/frontend/src/*`

### Backend Structure

**核心目錄:**

- `apps/backend/src/` - NestJS 原始碼
  - `auth/` - 認證模組（JWT + Google OAuth）
    - `strategies/jwt.strategy.ts` - Passport JWT 策略
    - `guards/` - JWT 與 Admin 守衛
  - `products/` - 商品管理模組
  - `cart/` - 購物車模組
  - `orders/` - 訂單模組
  - `coupons/` - 優惠券模組
  - `stripe/` - Stripe 付款模組（Checkout Session + Webhook）
  - `prisma/` - Prisma 服務封裝
- `apps/backend/prisma/schema.prisma` - 資料模型定義（User, Product, Cart, Order, Coupon）

**模組架構:** 每個功能模組遵循 NestJS 標準結構：

- `module.ts` - 模組定義
- `controller.ts` - 路由控制器
- `service.ts` - 業務邏輯
- `dto/` - 資料傳輸物件（使用 class-validator 驗證）

## Authentication Flow

**Google OAuth + JWT 混合認證:**

1. **前端流程:**
   - 使用 NextAuth 5.0 Beta 的 Google Provider
   - 取得 Google ID Token 後，透過 JWT Callback 發送至 `/auth/oauth/google`
   - 後端返回 `accessToken`，存入 NextAuth Session
   - 所有需認證的請求帶 `Authorization: Bearer {accessToken}`

2. **後端流程:**
   - `AuthService.verifyGoogleToken()` 驗證 Google ID Token
   - 從 payload 提取 email、googleId、name
   - 查詢或建立用戶（Prisma）
   - 檢查 Admin 白名單（`ADMIN_EMAILS = ['castle2668@gmail.com']`）
   - 簽發 JWT Token（15 分鐘有效期）

3. **API 保護:**
   - `@UseGuards(JwtAuthGuard)` - 需要登入
   - `@UseGuards(JwtAuthGuard, AdminGuard)` - 需要管理員權限

**重要檔案:**

- `apps/frontend/src/lib/auth.ts` - NextAuth 配置
- `apps/backend/src/auth/auth.service.ts` - 認證業務邏輯
- `apps/backend/src/auth/strategies/jwt.strategy.ts` - JWT 驗證策略

## State Management (Frontend)

使用 React Context API + useReducer 管理狀態，無需 Redux：

1. **AuthContext** - 認證狀態
   - `user`, `loading`, `isAuthenticated`
   - `loginWithGoogle()`, `logout()`

2. **GlobalContext** - 購物車與全域訊息
   - `cart`, `messages`, `isLoading`
   - `getCart()`, `addToCart()`, `updateQty()`, `removeCart()`, `addCouponCode()`

3. **ProductsContext** - 商品狀態
   - `products`, `pagination`, `allProducts`
   - `getProducts()`, `getAllProducts(page)`

**使用方式:** 在 `app/Providers.tsx` 中嵌套所有 Provider，所有頁面可透過 `useContext()` 存取。

## Database Schema (Prisma)

**主要資料模型:**

- `User` - 使用者（支援 USER 與 ADMIN 角色）
  - 欄位: `id`, `email`, `name`, `googleId`, `role`
  - 關聯: `orders[]`, `cart`

- `Product` - 商品
  - 欄位: `title`, `description`, `imageUrl`, `category`, `originPrice`, `price`, `isEnabled`
  - 關聯: `orderItems[]`, `cartItems[]`

- `Cart` - 購物車（一對一關聯到 User）
  - 關聯: `items[]` (CartItem), `coupon`

- `CartItem` - 購物車項目
  - 關聯: `cart`, `product`
  - 限制: `@@unique([cartId, productId])` - 同商品不重複

- `Order` - 訂單
  - 欄位: `total`, `finalTotal`, `status` (OrderStatus: PENDING/PAID/CANCELLED), `paidAt`, `stripeSessionId`, `recipientName`, `recipientAddress`
  - 關聯: `user`, `items[]` (OrderItem), `coupon`

- `OrderItem` - 訂單項目（價格快照）
  - 關聯: `order`, `product`
  - 欄位: `quantity`, `price` (下單時的價格)

- `Coupon` - 優惠券
  - 欄位: `code`, `title`, `percent` (80 = 打8折), `dueDate`, `isEnabled`

## API Patterns

**後端 API 慣例:**

- 所有 API 基礎路徑: `/api/*`
- 認證端點: `/auth/*`
- 需登入的端點: 使用 `@UseGuards(JwtAuthGuard)`
- 管理員端點: 使用 `@UseGuards(JwtAuthGuard, AdminGuard)`
- DTO 驗證: 使用 `class-validator` 裝飾器（`@IsNotEmpty()`, `@IsEmail()`, `@IsInt()` 等）
- 分頁查詢: Query 參數 `?page=1&category=weapon`

**前端 API 呼叫:**

- 透過 `apps/frontend/src/lib/apiClient.ts` 統一管理
- Axios 實例配置 `withCredentials: true`
- 所有函數命名為 `api[Action][Resource]`，例如：
  - `apiGetAllProducts()`, `apiAddCart()`, `apiCreateOrder()`
  - `apiAdminGetProducts()`, `apiAdminAddCoupon()`

## Coding Principles

- **KISS (Keep It Simple, Stupid):** 選擇最簡單可行的方案，避免過度設計
- **DRY (Don't Repeat Yourself):** 消除重複邏輯，但不要為了 DRY 而做不必要的抽象——三行重複的程式碼優於一個過早的抽象
- **YAGNI (You Aren't Gonna Need It):** 只實作當前需求，不為假設的未來預留擴充
- **單一職責:** 每個函數、模組只做一件事
- **最小變更:** 修改程式碼時只動需要動的部分，不順手重構無關程式碼

## Important Notes

### 前端開發注意事項

- **Shadcn UI / Tailwind:** 使用 `globals.css` 的 CSS variables 定義主題色（`--primary` 為楓紅 `#c1170c`），元件樣式透過 `className` + Tailwind utility class 管理，無 `sx` prop
- **i18n:** 雖然已設置 i18next，但目前主要使用繁體中文
- **環境變數:** Next.js 環境變數需加 `NEXT_PUBLIC_` 前綴才能在客戶端使用
- **NextAuth Session:** 存取 session 使用 `useSession()` hook，`session.accessToken` 為後端 JWT

### 後端開發注意事項

- **Prisma 變更:** 修改 `schema.prisma` 後必須執行 `pnpm prisma migrate dev` 並生成 Client
- **Admin 權限:** 目前只有 `castle2668@gmail.com` 為管理員（硬編碼在 `auth.service.ts`）
- **JWT Secret:** 透過環境變數 `JWT_SECRET` 設定
- **CORS:** 後端已配置允許前端來源（`origin: 'http://localhost:3000'` 或 Vercel 網域）
- **軟刪除:** 商品刪除使用 `isEnabled: false` 而非真正刪除記錄
- **Stripe:** 使用 Stripe Checkout (Test Mode) 處理付款，環境變數 `STRIPE_SECRET_KEY` 和 `STRIPE_WEBHOOK_SECRET`。TWD 非 zero-decimal currency，金額需乘以 100 傳給 Stripe API（如 270 TWD → unit_amount: 27000）。本地開發需用 `stripe listen --forward-to localhost:3001/v1/stripe/webhook` 轉發 Webhook

### Git Workflow

- 主分支: `main`
- 開發分支: `dev`
- 使用 Husky + lint-staged 進行 pre-commit 檢查
- Commit message 遵循 Conventional Commits
- Commit message 格式：

  ```text
  Type(Scope): Subject

  1. First change description.
  2. Second change description.

  Note:
  1. Please run "pnpm install" to apply this commit.
  ```

  - **Header（最長 72 字元）:** `Type(Scope): Subject` 或 `Type(Scope)!: Subject`（重大變更）
    - **Type（必填，首字大寫）:** `Build`, `Chore`, `CI`, `Deprecate`, `Docs`, `Feat`, `Fix`, `Perf`, `Refactor`, `Release`, `Test`, `Revert`, `Style`
    - **Scope（必填，首字大寫）:** `API`, `Config`, `Framework`, `Function`, `Git`, `Infra`, `Lang`, `Module`, `Project`, `Theme`, `Vendor`, `Views`
    - **Subject:** 祈使句，首字大寫，不帶主語，結尾不加符號。常用動詞：Add, Fix, Remove, Rename, Replace, Simplify, Update, Upgrade
    - **Breaking Change:** 若 Footer 含 `BREAKING CHANGE:`，Header 必須加 `!`（例如 `Feat(API)!: Remove legacy endpoint`）
  - **Body（與 Header 之間空一行）:** 條列式以阿拉伯數字開頭，每行首字大寫，以 `.` 結尾，格式為 `1. Xxxx.`。依重要度排序，無法區分則依首字字母排列
  - **Footer（選填，與 Body 之間空一行）:** 關鍵字順序為 `BREAKING CHANGE:` → `Note:` → `Reference:`。內容同樣使用條列格式 `1. Xxxx.`（每行最長 100 字元）
    - `BREAKING CHANGE:` 與 Body 之間須空**兩行**
    - `Note:` 備忘說明（如 `1. Please run "pnpm install" to apply this commit.`）
    - `Reference:` 參考資料、Issue Key
  - **分批 Commit:** 相關的變更歸為同一個 commit，不需要把所有修改塞進一個 commit。例如後端修復一個、前端修復一個、測試修復一個，依功能或模組分門別類提交
  - **不使用顏文字或表情符號**

### Deployment

- **Frontend:** Next.js `output: standalone` 配置，適合 Docker 或 Vercel 部署
- **Backend:** 使用 `pnpm start:prod` 啟動生產環境（會自動執行 `prisma migrate deploy`）
- **Database:** PostgreSQL（透過環境變數 `DATABASE_URL` 連接；Prisma CLI 走直連，見 `apps/backend/prisma.config.ts`）
