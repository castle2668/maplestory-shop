# 本地開發指南

從 0 開始運行專案的完整步驟。

## 📋 前置需求

1. **Node.js** >= 18.0.0
   - 檢查：`node --version`
   - 下載：<https://nodejs.org/>

2. **pnpm** >= 8.0.0
   - 安裝：`npm install -g pnpm@8.9.0`
   - 檢查：`pnpm --version`

3. **Docker Desktop**
   - 下載：<https://www.docker.com/products/docker-desktop>
   - 檢查：`docker --version`

## 🚀 快速開始（7 步驟）

### 1. Clone 專案

```bash
git clone <repository-url>
cd maplestory-shop
```

### 2. 安裝依賴

```bash
pnpm install
```

### 3. 啟動資料庫服務

```bash
docker compose --profile dev up -d
```

啟動的服務：

- PostgreSQL (端口 5432)
- Redis (端口 6379)
- pgAdmin (端口 2673，可選)

### 4. 設置環境變數

在以下位置創建環境變數文件：

#### `apps/api-gateway/.env`

```env
NODE_ENV=development
PORT=2669
JWT_SECRET=dev-jwt-secret-key-12345
AUTH_SERVICE_HOST=localhost
AUTH_SERVICE_PORT=2670
SHOP_SERVICE_HOST=localhost
SHOP_SERVICE_PORT=2671
```

#### `apps/auth-service/.env`

```env
NODE_ENV=development
PORT=2670
AUTH_SERVICE_PORT=2670
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=maplestory_shop
JWT_SECRET=dev-jwt-secret-key-12345
JWT_EXPIRES_IN=7d
```

#### `apps/shop-service/.env`

```env
NODE_ENV=development
PORT=2671
SHOP_SERVICE_PORT=2671
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=maplestory_shop
REDIS_URL=redis://localhost:6379
```

#### `apps/frontend/.env.local`

```env
NODE_ENV=development
PORT=2668
NEXTAUTH_URL=http://localhost:2668
NEXTAUTH_SECRET=dev-nextauth-secret-key-12345
NEXT_PUBLIC_API_URL=http://localhost:2669/api
```

### 5. 導入商品資料

```bash
# 方法 1：直接導入（如果資料已存在會跳過）
docker compose --profile dev exec -T postgres psql -U postgres -d maplestory_shop < import-products.sql

# 方法 2：強制重新導入（會清空現有資料）
./scripts/import-products.sh --force
```

> **注意**：如果看到 `INSERT 0 0`，表示資料已經存在，這是正常的。如果想重新導入所有資料，請使用方法 2。

### 6. 創建管理員帳號

```bash
cd apps/auth-service
pnpm create-admin
```

管理員資訊：

- Email: `admin@example.com`
- Password: `admin123`

### 7. 啟動開發伺服器

```bash
# 回到專案根目錄
cd ../..

# 啟動所有服務
pnpm dev
```

## ✅ 完成

訪問以下網址：

- **前端應用**: <http://localhost:2668>
- **API 文檔**: <http://localhost:2669/api/docs>
- **pgAdmin**: <http://localhost:2673> (帳號：`admin@admin.com` / 密碼：`admin`)

## 🛠️ 常用指令

```bash
# 啟動所有服務
pnpm dev

# 停止資料庫服務
docker compose --profile dev down

# 重置資料庫（刪除所有資料）
docker compose --profile dev down -v
docker compose --profile dev up -d
docker compose --profile dev exec -T postgres \
  psql -U postgres -d maplestory_shop < import-products.sql
cd apps/auth-service && pnpm create-admin && cd ../..
```

## 🔧 疑難排解

### 端口被占用

```bash
# macOS/Linux
lsof -i :2668

# 修改對應服務的 .env 文件中的 PORT 設定
```

### 資料庫連接失敗

```bash
# 檢查容器狀態
docker compose --profile dev ps

# 查看日誌
docker compose --profile dev logs postgres
```

### 依賴安裝失敗

```bash
rm -rf node_modules apps/*/node_modules pnpm-lock.yaml
pnpm install
```
