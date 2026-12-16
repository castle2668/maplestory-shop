# 後端技術文件

> MapleStory Shop 後端架構與技術細節說明。

## 技術棧

| 技術                                | 版本    | 用途                |
| ----------------------------------- | ------- | ------------------- |
| NestJS                              | 11.1.16 | 後端框架            |
| Prisma                              | 7.5.0   | ORM / 資料庫存取    |
| PostgreSQL                          | 16      | 關聯式資料庫        |
| TypeScript                          | 5.9.3   | 型別安全            |
| Passport + JWT                      | —       | 身份認證            |
| Google Auth Library                 | —       | Google OAuth 驗證   |
| class-validator + class-transformer | —       | DTO 驗證與轉換      |
| Helmet                              | —       | 安全性 HTTP 標頭    |
| @nestjs/throttler                   | —       | API 速率限制        |
| @nestjs/swagger                     | —       | API 文件自動產生    |
| Stripe                              | —       | 線上付款（Test Mode）|
| Sentry                              | —       | 錯誤追蹤與監控      |
| Jest + Supertest                    | —       | 單元測試與 E2E 測試 |

## 模組架構

每個功能模組遵循 NestJS 標準結構：`module.ts`、`controller.ts`、`service.ts`、`dto/`。

```
apps/backend/src/
├── auth/                  # 認證模組（JWT + Google OAuth）
│   ├── strategies/
│   │   └── jwt.strategy.ts    # Passport JWT 策略
│   ├── guards/
│   │   ├── jwt-auth.guard.ts  # JWT 認證守衛
│   │   └── admin.guard.ts     # 管理員權限守衛
│   ├── dto/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   └── auth.service.ts
├── products/              # 商品管理模組
├── cart/                  # 購物車模組
├── orders/                # 訂單模組
├── coupons/               # 優惠券模組
├── stripe/                # Stripe 付款模組
├── prisma/                # Prisma 服務封裝
├── health/                # Health Check 端點
└── main.ts
```

### 模組說明

- **auth/** — 處理 Google OAuth 登入、JWT 簽發與驗證、Token 刷新機制，以及角色權限控管。
- **products/** — 商品 CRUD 操作，支援分頁與分類篩選。
- **cart/** — 購物車管理，包含新增、修改數量、刪除品項，以及套用優惠券。
- **orders/** — 訂單建立、查詢、付款等流程。
- **stripe/** — Stripe Checkout Session 建立與 Webhook 付款確認。
- **coupons/** — 優惠券驗證與管理。
- **prisma/** — 封裝 Prisma Client，提供統一的資料庫存取服務。
- **health/** — 應用程式健康狀態檢查端點。

## 認證流程（後端）

```mermaid
flowchart TD
    A[前端傳入 Google ID Token] --> B[AuthService.verifyGoogleToken]
    B --> C[從 Payload 提取 email / googleId / name]
    C --> D{使用者是否存在？}
    D -- 是 --> E[更新使用者資訊]
    D -- 否 --> F[建立新使用者]
    E --> G{email ∈ ADMIN_EMAILS？}
    F --> G
    G -- 是 --> H[角色設為 ADMIN]
    G -- 否 --> I[角色設為 USER]
    H --> J[簽發 JWT Access Token + Refresh Token]
    I --> J
    J --> K[回傳 accessToken + refreshToken]
```

### 詳細步驟

1. **驗證 Google Token** — `AuthService.verifyGoogleToken()` 使用 Google Auth Library 驗證前端傳入的 Google ID Token 合法性。
2. **提取使用者資訊** — 從驗證後的 Payload 中取得 `email`、`googleId`、`name`。
3. **查詢或建立使用者** — 透過 Prisma 以 `googleId` 查詢使用者，若不存在則自動建立新帳號。
4. **檢查管理員白名單** — 比對 `ADMIN_EMAILS`（目前為 `['castle2668@gmail.com']`），設定使用者角色。
5. **簽發 Token** — 產生 JWT Access Token（15 分鐘有效期）與 Refresh Token。
6. **API 保護機制：**
   - `@UseGuards(JwtAuthGuard)` — 需要登入才能存取。
   - `@UseGuards(JwtAuthGuard, AdminGuard)` — 需要管理員權限。

## 資料庫 Schema（Prisma）

### 資料模型關聯圖

```mermaid
erDiagram
    User ||--o{ Order : "下單"
    User ||--o| Cart : "擁有"
    User ||--o{ RefreshToken : "持有"

    Order ||--|{ OrderItem : "包含"
    Order }o--o| Coupon : "使用"

    OrderItem }o--|| Product : "對應"

    Cart ||--o{ CartItem : "包含"
    Cart }o--o| Coupon : "套用"

    CartItem }o--|| Product : "對應"

    User {
        UUID id PK
        String email UK
        String name
        String googleId
        Enum role "ADMIN / USER"
    }

    Product {
        UUID id PK
        String title
        String category
        Int originPrice
        Int price
        Boolean isEnabled
    }

    Order {
        UUID id PK
        UUID userId FK
        Int total
        Int finalTotal
        Enum status "PENDING / PAID / CANCELLED"
        DateTime paidAt
        String stripeSessionId UK
    }

    Cart {
        UUID id PK
        UUID userId FK_UK
        UUID couponId FK
    }

    Coupon {
        UUID id PK
        String code UK
        Int percent
        DateTime dueDate
        Boolean isEnabled
    }
```

### 模型定義

#### User（使用者）

| 欄位     | 類型                | 說明            |
| -------- | ------------------- | --------------- |
| id       | UUID                | 主鍵            |
| email    | String (unique)     | 電子郵件        |
| name     | String              | 使用者名稱      |
| googleId | String              | Google OAuth ID |
| role     | Enum (ADMIN / USER) | 使用者角色      |

**關聯：** `orders[]`、`cart`、`refreshTokens[]`

#### RefreshToken（刷新令牌）

| 欄位      | 類型            | 說明                        |
| --------- | --------------- | --------------------------- |
| id        | UUID            | 主鍵                        |
| token     | String (unique) | 刷新令牌                    |
| expiresAt | DateTime        | 過期時間                    |
| userId    | UUID            | 外鍵 → User（CASCADE 刪除） |

#### Product（商品）

| 欄位        | 類型              | 說明                   |
| ----------- | ----------------- | ---------------------- |
| id          | UUID              | 主鍵                   |
| title       | String            | 商品名稱               |
| content     | String            | 商品內容               |
| description | String            | 商品描述               |
| specs       | String            | 商品規格               |
| imageUrl    | String            | 圖片網址               |
| category    | String (indexed)  | 商品分類               |
| unit        | String            | 單位                   |
| originPrice | Int               | 原價                   |
| price       | Int               | 售價                   |
| isEnabled   | Boolean (indexed) | 是否啟用（軟刪除機制） |

**關聯：** `orderItems[]`、`cartItems[]`

#### Cart（購物車）

| 欄位     | 類型          | 說明                    |
| -------- | ------------- | ----------------------- |
| id       | UUID          | 主鍵                    |
| userId   | UUID (unique) | 外鍵 → User（一對一）   |
| couponId | UUID?         | 外鍵 → Coupon（可為空） |

**關聯：** `user`、`items[]`（CartItem）、`coupon`

#### CartItem（購物車品項）

| 欄位      | 類型 | 說明           |
| --------- | ---- | -------------- |
| id        | UUID | 主鍵           |
| cartId    | UUID | 外鍵 → Cart    |
| productId | UUID | 外鍵 → Product |
| quantity  | Int  | 數量           |

**限制：** `@@unique([cartId, productId])` — 同一購物車中不可重複同一商品。

#### Coupon（優惠券）

| 欄位      | 類型            | 說明                       |
| --------- | --------------- | -------------------------- |
| id        | UUID            | 主鍵                       |
| code      | String (unique) | 優惠碼                     |
| title     | String          | 優惠券名稱                 |
| percent   | Int             | 折扣百分比（80 = 打 8 折） |
| dueDate   | DateTime        | 到期日                     |
| isEnabled | Boolean         | 是否啟用                   |

**關聯：** `orders[]`、`carts[]`

#### Order（訂單）

| 欄位             | 類型                              | 說明                    |
| ---------------- | --------------------------------- | ----------------------- |
| id               | UUID                              | 主鍵                    |
| userId           | UUID (indexed)                    | 外鍵 → User             |
| total            | Int                               | 訂單總額                |
| finalTotal       | Int                               | 折扣後總額              |
| couponId         | UUID?                             | 外鍵 → Coupon           |
| status           | OrderStatus (indexed)             | 訂單狀態（PENDING/PAID/CANCELLED） |
| paidAt           | DateTime?                         | 付款時間                |
| stripeSessionId  | String? (unique)                  | Stripe Checkout Session ID |
| recipientName    | String                            | 收件人姓名              |
| recipientPhone   | String                            | 收件人電話              |
| recipientAddress | String                            | 收件人地址              |
| recipientEmail   | String                            | 收件人電子郵件          |
| message          | String?                           | 訂單備註                |

**關聯：** `user`、`items[]`（OrderItem）、`coupon`
**索引：** `userId`、`status`

#### OrderItem（訂單品項）

| 欄位      | 類型 | 說明                           |
| --------- | ---- | ------------------------------ |
| id        | UUID | 主鍵                           |
| orderId   | UUID | 外鍵 → Order                   |
| productId | UUID | 外鍵 → Product                 |
| quantity  | Int  | 數量                           |
| price     | Int  | 價格快照（下單當下的商品價格） |

## API 端點

### 認證（Auth）

| 方法 | 路徑                    | 說明              | 認證 |
| ---- | ----------------------- | ----------------- | ---- |
| POST | `/v1/auth/oauth/google` | Google OAuth 登入 | 無   |
| POST | `/v1/auth/refresh`      | 刷新 Access Token | 無   |

### 商品（Products）

| 方法 | 路徑               | 說明                           | 認證 |
| ---- | ------------------ | ------------------------------ | ---- |
| GET  | `/v1/products`     | 取得商品列表（支援分頁與分類） | 無   |
| GET  | `/v1/products/:id` | 取得單一商品詳情               | 無   |

### 購物車（Cart）

| 方法   | 路徑               | 說明               | 認證 |
| ------ | ------------------ | ------------------ | ---- |
| GET    | `/v1/cart`         | 取得購物車內容     | JWT  |
| POST   | `/v1/cart`         | 新增商品至購物車   | JWT  |
| PATCH  | `/v1/cart/:itemId` | 更新購物車品項數量 | JWT  |
| DELETE | `/v1/cart/:itemId` | 移除購物車品項     | JWT  |
| POST   | `/v1/cart/coupon`  | 套用優惠券至購物車 | JWT  |

### 訂單（Orders）

| 方法 | 路徑                      | 說明                          | 認證        |
| ---- | ------------------------- | ----------------------------- | ----------- |
| GET  | `/v1/orders`              | 取得使用者訂單列表            | JWT         |
| POST | `/v1/orders`              | 建立新訂單                    | JWT         |
| GET  | `/v1/orders/:id`          | 取得訂單詳情                  | JWT         |
| POST | `/v1/orders/:id/checkout` | 建立 Stripe Checkout Session  | JWT         |
| PUT  | `/v1/orders/:id/paid`     | 標記訂單已付款                | JWT + Admin |
| PUT  | `/v1/orders/:id/cancel`   | 取消訂單                      | JWT         |

### Stripe Webhook

| 方法 | 路徑                  | 說明                     | 認證               |
| ---- | --------------------- | ------------------------ | ------------------ |
| POST | `/v1/stripe/webhook`  | Stripe 付款事件回調      | Stripe 簽名驗證    |

### 優惠券（Coupons）

| 方法 | 路徑                 | 說明               | 認證 |
| ---- | -------------------- | ------------------ | ---- |
| POST | `/v1/coupons/verify` | 驗證優惠券是否有效 | JWT  |

### 管理員（Admin）

| 方法   | 路徑                     | 說明                   | 認證        |
| ------ | ------------------------ | ---------------------- | ----------- |
| GET    | `/v1/admin/products`     | 取得所有商品（含停用） | JWT + Admin |
| POST   | `/v1/admin/products`     | 新增商品               | JWT + Admin |
| PUT    | `/v1/admin/products/:id` | 更新商品               | JWT + Admin |
| DELETE | `/v1/admin/products/:id` | 刪除商品（軟刪除）     | JWT + Admin |
| GET    | `/v1/admin/orders`       | 取得所有訂單           | JWT + Admin |
| PUT    | `/v1/admin/orders/:id`   | 更新訂單               | JWT + Admin |
| GET    | `/v1/admin/coupons`      | 取得所有優惠券         | JWT + Admin |
| POST   | `/v1/admin/coupons`      | 新增優惠券             | JWT + Admin |
| PUT    | `/v1/admin/coupons/:id`  | 更新優惠券             | JWT + Admin |
| DELETE | `/v1/admin/coupons/:id`  | 刪除優惠券             | JWT + Admin |

### Health Check

| 方法 | 路徑      | 說明             | 認證 |
| ---- | --------- | ---------------- | ---- |
| GET  | `/health` | 應用程式健康狀態 | 無   |

## DTO 驗證

使用 `class-validator` 裝飾器進行請求資料驗證，搭配 `class-transformer` 進行型別轉換。

### 常用驗證裝飾器

| 裝飾器              | 說明            |
| ------------------- | --------------- |
| `@IsNotEmpty()`     | 不可為空        |
| `@IsEmail()`        | 電子郵件格式    |
| `@IsInt()`          | 整數            |
| `@IsOptional()`     | 可選欄位        |
| `@Min()` / `@Max()` | 最小值 / 最大值 |
| `@IsString()`       | 字串型別        |
| `@IsBoolean()`      | 布林型別        |
| `@IsEnum()`         | 列舉值          |

### 範例

```typescript
export class CreateProductDto {
  @IsNotEmpty()
  @IsString()
  title: string

  @IsInt()
  @Min(0)
  originPrice: number

  @IsInt()
  @Min(0)
  price: number

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean
}
```

## 環境變數

| 變數                   | 說明                       | 範例                                               |
| ---------------------- | -------------------------- | -------------------------------------------------- |
| `DATABASE_URL`         | PostgreSQL 連線字串        | `postgresql://user:pass@localhost:5432/maplestory` |
| `DIRECT_URL`           | 選填，Prisma CLI 直連字串  | 未設定時由 `DATABASE_URL` 推得（見 `prisma.config.ts`） |
| `JWT_SECRET`           | JWT 簽名密鑰               | （機密）                                           |
| `GOOGLE_CLIENT_ID`     | Google OAuth Client ID     | `xxx.apps.googleusercontent.com`                   |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | （機密）                                           |
| `FRONTEND_URL`         | 前端網址（用於 CORS 設定） | `http://localhost:3000`                            |
| `PORT`                 | 服務埠號                   | `3001`                                             |
| `STRIPE_SECRET_KEY`    | Stripe 測試密鑰             | `sk_test_...`                                      |
| `STRIPE_WEBHOOK_SECRET`| Stripe Webhook 簽名密鑰    | `whsec_...`                                        |
| `SENTRY_DSN`           | Sentry 錯誤追蹤 DSN        | `https://xxx@sentry.io/xxx`                        |

## 測試

```bash
cd apps/backend

# 單元測試
pnpm test

# E2E 測試
pnpm test:e2e

# 測試覆蓋率報告
pnpm test:cov
```

## 注意事項

- **Prisma Schema 變更：** 修改 `prisma/schema.prisma` 後，必須執行 `pnpm prisma migrate dev` 產生遷移檔案，並重新生成 Prisma Client。
- **軟刪除機制：** 商品刪除不會真正移除資料庫記錄，而是將 `isEnabled` 設為 `false`。前端商品列表會自動過濾停用商品。
- **CORS 設定：** 後端已配置允許前端來源（開發環境為 `http://localhost:3000`，正式環境為 Vercel 網域），透過 `FRONTEND_URL` 環境變數控制。
- **API 欄位命名：** 所有 API 欄位統一使用 camelCase（如 `originPrice`、`isEnabled`、`finalTotal`），前後端之間無格式轉換層。
- **管理員權限：** 目前僅 `castle2668@gmail.com` 為管理員，硬編碼於 `auth.service.ts` 中。
- **速率限制：** 透過 `@nestjs/throttler` 防止 API 濫用。
- **安全性標頭：** 透過 Helmet 設定安全性 HTTP 標頭。
