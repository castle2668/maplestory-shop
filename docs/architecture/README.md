# MapleStory Shop — 架構總覽

> 本文件描述 MapleStory Shop 專案的整體架構設計、技術選型與資料流。

---

## 目錄

- [Monorepo 架構](#monorepo-架構)
- [技術棧總覽](#技術棧總覽)
- [Shared Types（共用型別）](#shared-types共用型別)
- [資料流概覽](#資料流概覽)
- [命名慣例](#命名慣例)

---

## Monorepo 架構

本專案採用 **pnpm workspaces + TurboRepo** 管理 Monorepo，將前端、後端與共用套件集中在同一個版本庫中，確保跨專案的型別一致性與開發效率。

### 目錄結構

```text
/
├── apps/
│   ├── frontend/        # Next.js 16 App Router
│   └── backend/         # NestJS 11
├── packages/
│   └── shared-types/    # @maplestory-shop/shared-types（共用 TypeScript interface）
├── eslint.config.mjs    # ESLint 統一設定
├── commitlint.config.js # Commit 訊息規範
├── turbo.json           # TurboRepo pipeline 設定
├── docker-compose.yml   # Docker Compose 設定
└── pnpm-workspace.yaml  # pnpm workspace 定義
```

### pnpm Workspace

`pnpm-workspace.yaml` 定義的套件範圍：

- `apps/*` — 應用程式（frontend、backend）
- `packages/*` — 共用套件（shared-types）

### TurboRepo Pipeline

| Task    | 說明           | 依賴關係 | 快取     | 輸出                   |
| ------- | -------------- | -------- | -------- | ---------------------- |
| `dev`   | 啟動開發伺服器 | —        | 不快取   | persistent（持續執行） |
| `build` | 建構生產版本   | `^build` | 啟用快取 | `.next/**`、`dist/**`  |
| `lint`  | 程式碼靜態檢查 | `^lint`  | 啟用快取 | —                      |
| `test`  | 執行測試       | `^build` | 啟用快取 | —                      |

> `^` 前綴表示先執行所有依賴套件的同名任務，再執行本套件的任務。

---

## 技術棧總覽

| 分類          | 技術                    | 版本    |
| ------------- | ----------------------- | ------- |
| 前端框架      | Next.js                 | 16.1.6  |
| UI 函式庫     | React                   | 19.2.4  |
| 樣式方案      | Tailwind CSS            | 4.2.1   |
| UI 元件庫     | Shadcn UI + Radix UI    | —       |
| 前端認證      | NextAuth                | 4.24.13 |
| 後端框架      | NestJS                  | 11.1.16 |
| ORM           | Prisma                  | 7.5.0   |
| 資料庫        | PostgreSQL              | 16      |
| 程式語言      | TypeScript              | 5.9.3   |
| 線上付款      | Stripe (Test Mode)      | —       |
| 錯誤追蹤      | Sentry                  | 10.43.0 |
| Monorepo 工具 | TurboRepo + pnpm        | —       |
| 容器化        | Docker + Docker Compose | —       |

---

## Shared Types（共用型別）

套件名稱：`@maplestory-shop/shared-types`

前後端共用的 TypeScript interface，確保 API 契約一致：

| Interface        | 說明       |
| ---------------- | ---------- |
| `IUser`          | 使用者     |
| `IProduct`       | 商品       |
| `ICoupon`        | 優惠券     |
| `ICouponSummary` | 優惠券摘要 |
| `ICartItem`      | 購物車項目 |
| `ICart`          | 購物車     |
| `IOrderItem`     | 訂單項目   |
| `IOrder`         | 訂單       |
| `IPagination`    | 分頁資訊   |
| `OrderStatus`    | 訂單狀態   |

> **重要：** 所有 API 欄位統一使用 **camelCase**（如 `originPrice`、`isEnabled`、`finalTotal`），前後端之間不做任何命名轉換。

---

## 資料流概覽

### 請求流程

```mermaid
graph TD
    A[🧑 使用者] --> B[Next.js Frontend]
    B --> |React Context 管理狀態| C[Next.js API Routes]
    C --> |代理層轉發| D[NestJS Backend]
    D --> |Prisma ORM| E[(PostgreSQL)]
```

### 認證流程

```mermaid
sequenceDiagram
    actor User as 使用者
    participant FE as Next.js Frontend
    participant NA as NextAuth
    participant BE as NestJS Backend
    participant DB as PostgreSQL

    User->>FE: 點擊 Google 登入
    FE->>NA: 發起 Google OAuth
    NA-->>FE: 取得 Google ID Token
    FE->>BE: POST /auth/oauth/google（ID Token）
    BE->>BE: 驗證 Google ID Token
    BE->>DB: 查詢或建立使用者
    DB-->>BE: 使用者資料
    BE-->>FE: accessToken + refreshToken
    FE->>NA: 存入 NextAuth Session
    Note over FE,BE: 後續請求帶上 Authorization: Bearer {accessToken}
```

### 前端狀態管理

使用 **React Context API + useReducer** 管理全域狀態，無需 Redux：

| Context           | 職責                     |
| ----------------- | ------------------------ |
| `AuthContext`     | 認證狀態、登入 / 登出    |
| `GlobalContext`   | 購物車操作、全域訊息提示 |
| `ProductsContext` | 商品列表、分頁           |

---

## 命名慣例

| 項目        | 規範                                                         |
| ----------- | ------------------------------------------------------------ |
| API 欄位    | 統一 **camelCase**，前後端不做轉換                           |
| Commit 訊息 | 遵循 **Conventional Commits**，格式為 `Type(Scope): Subject` |
| Git 分支    | `main`（生產環境）、`dev`（開發環境）                        |
