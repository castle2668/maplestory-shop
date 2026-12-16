# 部署指南

本文件說明 MapleStory Shop 的部署架構、本地開發環境設定，以及各平台的雲端部署流程。

## 部署架構總覽

```mermaid
graph LR
    A[🧑 使用者] --> B[Vercel<br/>Next.js Frontend]
    B --> C[Render<br/>NestJS Backend]
    C --> D[(Neon<br/>PostgreSQL)]

    style B fill:#000,color:#fff
    style C fill:#46E3B7,color:#000
    style D fill:#4169E1,color:#fff
```

| 平台   | 服務             | 用途               |
| ------ | ---------------- | ------------------ |
| Neon   | PostgreSQL       | 雲端資料庫         |
| Render | NestJS Backend   | 後端 API 服務      |
| Vercel | Next.js Frontend | 前端靜態與 SSR 頁面 |

---

## 本地開發環境

### 前置需求

- **Node.js** 24+
- **pnpm** 8+
- **Docker** & **Docker Compose**

### 資料庫（Docker Compose）

專案根目錄的 `docker-compose.yml` 提供本地開發所需的資料庫服務：

| 服務      | 映像檔                  | 連接埠 | 說明                     |
| --------- | ----------------------- | ------ | ------------------------ |
| db        | `postgres:16-alpine`    | 5432   | PostgreSQL 資料庫        |
| pgadmin   | `dpage/pgadmin4:latest` | 5050   | 資料庫管理介面（Web GUI） |

**資料庫連線資訊：**

- 使用者：`postgres`
- 密碼：`postgres`
- 資料庫名稱：`maplestory`

**pgAdmin 登入資訊：**

- Email：`admin@example.com`
- 密碼：`admin`
- 網址：`http://localhost:5050`

**持久化儲存：** 使用 Docker Named Volume `postgres_data`，資料在容器重啟後不會遺失。

```bash
# 啟動資料庫服務
docker compose up -d

# 停止資料庫服務
docker compose down

# 停止並移除資料（包含 Volume）
docker compose down -v
```

### 安裝與啟動

```bash
# 安裝依賴
pnpm install

# 生成 Prisma Client 並執行資料庫遷移
cd apps/backend && pnpm prisma generate && pnpm prisma migrate dev

# 回到專案根目錄，同時啟動前後端開發伺服器
cd ../..
pnpm dev
```

> 執行 `pnpm dev` 會透過 TurboRepo 同時啟動前端（Next.js）與後端（NestJS）開發伺服器。

---

## 雲端部署

### Neon（Database）

[Neon](https://neon.tech/) 提供 Serverless PostgreSQL 服務，適合作為正式環境的資料庫。

1. 在 Neon Console 建立新專案並建立 PostgreSQL 資料庫。
2. 取得連線字串（格式如 `postgresql://user:password@host/dbname?sslmode=require`）。
3. 將連線字串填入 Render 後端服務的 `DATABASE_URL` 環境變數，使用 pooler 連線（主機名稱帶 `-pooler`）。

> Prisma CLI（`prisma migrate deploy`）不能經過 pooler：PgBouncer transaction 模式下 advisory lock 可能解不開，導致下一次部署等鎖逾時（P1002）。`apps/backend/prisma.config.ts` 會優先使用 `DIRECT_URL`；未設定時把 `DATABASE_URL` 主機名稱的 `-pooler` 去掉改走直連，所以通常不需要另外設定。

> 不要使用 Render 內建的免費 Postgres：免費資料庫建立 30 天後會到期並刪除資料，正式資料庫請一律用 Neon。

### Render（Backend - NestJS）

[Render](https://render.com/) 用於部署 NestJS 後端服務。專案根目錄的 `render.yaml`（Blueprint）已定義完整建置與啟動設定。

**部署方式（Blueprint）：**

1. 於 Render Dashboard 點選 **New +** > **Blueprint**，連結此 GitHub repo。
2. Render 會自動讀取 `render.yaml` 建立 `maplestory-backend` web service。
3. 在服務的 **Environment** 頁面填入下列機密環境變數（`render.yaml` 中標記為 `sync: false`，不寫入 repo）。

**環境變數設定：**

| 環境變數              | 說明                               |
| --------------------- | ---------------------------------- |
| `DATABASE_URL`        | Neon PostgreSQL 連線字串           |
| `DIRECT_URL`          | 選填，Prisma CLI 用的直連字串      |
| `JWT_SECRET`          | JWT 簽名密鑰                      |
| `GOOGLE_CLIENT_ID`    | Google OAuth Client ID             |
| `GOOGLE_CLIENT_SECRET`| Google OAuth Client Secret         |
| `FRONTEND_URL`        | Vercel 前端網址（CORS 設定用）     |
| `STRIPE_SECRET_KEY`   | Stripe 測試/正式密鑰              |
| `STRIPE_WEBHOOK_SECRET`| Stripe Webhook 簽名密鑰          |
| `SENTRY_DSN`          | Sentry 錯誤追蹤 DSN（選填）        |

> `PORT` 由 Render 自動注入，毋須設定；NestJS 已透過 `process.env.PORT` 讀取。`NODE_ENV=production` 已在 `render.yaml` 中設定。

**部署注意事項：**

- 建置指令：`corepack pnpm@8.9.0 install --frozen-lockfile --prod=false --filter backend... && corepack pnpm@8.9.0 --filter backend build`（僅安裝後端及其 workspace 依賴）。Render 的 Node 24 環境 `/usr/bin` 是唯讀，不能用 `corepack enable`。
- 啟動指令：`npm --prefix apps/backend run start:prod`，啟動時會先執行 `prisma migrate deploy` 再啟動應用。
- 健康檢查路徑為 `/health`（`VERSION_NEUTRAL`，不帶 `/v1` 前綴）。
- 確保 `FRONTEND_URL` 與 Vercel 部署的網址一致，否則 CORS 請求會被擋下。
- **免費方案限制**：服務閒置 15 分鐘會休眠，下次請求需冷啟動（數十秒）；整個 workspace 共用每月 750 instance hours。若需 always-on，升級付費方案即可。

### Vercel（Frontend - Next.js）

[Vercel](https://vercel.com/) 用於部署 Next.js 前端應用。

**環境變數設定：**

| 環境變數              | 說明                               |
| --------------------- | ---------------------------------- |
| `BACKEND_URL`         | Render 後端 API 網址               |
| `NEXTAUTH_URL`        | Vercel 前端網址                    |
| `NEXTAUTH_SECRET`     | NextAuth 加密密鑰                  |
| `GOOGLE_CLIENT_ID`    | Google OAuth Client ID             |
| `GOOGLE_CLIENT_SECRET`| Google OAuth Client Secret         |

**部署注意事項：**

- Next.js 已配置 `output: standalone`，產出最佳化的獨立部署包，適用於 Docker 與 Vercel。
- 建構指令：`pnpm build`。
- Vercel 會自動偵測 Monorepo 結構，需將 Root Directory 設定為 `apps/frontend`。

---

## Docker 部署

除了雲端平台，專案也支援透過 Docker 進行容器化部署。

### Frontend Dockerfile（Multi-stage Build）

| 階段      | 說明                                                                  |
| --------- | --------------------------------------------------------------------- |
| **deps**   | 安裝 pnpm 依賴                                                       |
| **builder**| 建構 Next.js 應用（產出 standalone 輸出）                              |
| **runner** | 以 `node:24-alpine` 為基底，使用非 root 使用者（`nextjs:1001`）執行，監聽 Port `3000` |

### Backend Dockerfile（Multi-stage Build）

| 階段      | 說明                                                                  |
| --------- | --------------------------------------------------------------------- |
| **builder**| 安裝依賴、生成 Prisma Client、編譯 NestJS 應用                        |
| **runner** | 以 `node:24-alpine` 為基底，監聽 Port `3001`，啟動時自動執行 Prisma migrations |

---

## Google OAuth 設定

前往 [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services** → **Credentials** 進行設定。

### OAuth Consent Screen

| 階段         | 狀態           | 說明                               |
| ------------ | -------------- | ---------------------------------- |
| 測試階段     | **Testing**    | 只有加入 Test users 的帳號能登入   |
| 正式環境     | **In Production** | 所有 Google 帳號皆可登入         |

### Authorized Redirect URIs

需同時設定本地開發與正式環境的 Redirect URI：

- 本地開發：`http://localhost:3000/api/auth/callback/google`
- 正式環境：`https://<your-vercel-domain>/api/auth/callback/google`

---

## TurboRepo 配置

`turbo.json` 中透過 `globalEnv` 傳遞環境變數，確保建構快取在環境變數變更時正確失效：

```json
{
  "globalEnv": [
    "NEXTAUTH_SECRET",
    "NEXTAUTH_URL",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "BACKEND_URL",
    "NEXT_PUBLIC_SENTRY_DSN",
    "SENTRY_DSN",
    "SENTRY_ORG",
    "SENTRY_PROJECT",
    "SENTRY_AUTH_TOKEN"
  ]
}
```

> 當上述任一環境變數的值改變時，TurboRepo 會自動使相關的建構快取失效並重新建構。
