# Production 環境配置

## 📋 配置狀態

✅ **已有配置**：

- Digital Ocean App Platform 配置（`.do/app.yaml`）
- 所有服務的建置和運行指令
- 資料庫連線配置
- 環境變數結構

⚠️ **需要手動設定**：

- 在 Digital Ocean 控制台設定 SECRET 環境變數
- Redis 連線資訊（如果使用 Managed Redis）

## 🔧 環境變數配置

### 在 Digital Ocean 控制台需要設定的 SECRET 變數

#### API Gateway

- `JWT_SECRET` - JWT 簽章密鑰

#### Auth Service

- `JWT_SECRET` - JWT 簽章密鑰（需與 API Gateway 相同）

#### Shop Service

- `REDIS_HOST` - Redis 主機位址（如果使用 Managed Redis）
- `REDIS_PASSWORD` - Redis 密碼

#### Frontend

- `NEXTAUTH_URL` - 前端應用程式的完整 URL（例如：`https://your-domain.com`）
- `NEXTAUTH_SECRET` - NextAuth.js 密鑰
- `API_GATEWAY_URL` - API Gateway 的完整 URL（例如：`https://api-gateway-url.com`）

## 📝 環境變數對照表

| 服務         | 環境變數          | 說明            | 來源               |
| ------------ | ----------------- | --------------- | ------------------ |
| API Gateway  | `JWT_SECRET`      | JWT 簽章密鑰    | 手動設定（SECRET） |
| Auth Service | `JWT_SECRET`      | JWT 簽章密鑰    | 手動設定（SECRET） |
| Shop Service | `REDIS_HOST`      | Redis 主機      | 手動設定（SECRET） |
| Shop Service | `REDIS_PASSWORD`  | Redis 密碼      | 手動設定（SECRET） |
| Frontend     | `NEXTAUTH_URL`    | 前端 URL        | 手動設定（SECRET） |
| Frontend     | `NEXTAUTH_SECRET` | NextAuth 密鑰   | 手動設定（SECRET） |
| Frontend     | `API_GATEWAY_URL` | API Gateway URL | 手動設定（SECRET） |

## 🚀 部署步驟

1. **在 Digital Ocean 控制台設定環境變數**
   - 進入 App Platform
   - 選擇對應的服務
   - 在 Environment Variables 中設定上述 SECRET 變數

2. **確認資料庫連線**
   - `.do/app.yaml` 已自動配置資料庫連線
   - 確保資料庫已建立並運行

3. **確認 Redis 連線**（如果使用）
   - 在 Digital Ocean 建立 Managed Redis
   - 設定 `REDIS_HOST` 和 `REDIS_PASSWORD`

4. **部署**
   - 推送到 `feature/monorepo` 分支會自動觸發部署
   - 或手動在控制台觸發部署

## 📊 資料庫初始化

部署後需要：

1. **執行資料庫遷移**
   - TypeORM 在 production 環境不會自動同步（`synchronize: false`）
   - 需要手動執行遷移或使用 migration

2. **導入商品資料**
   - 使用 `import-products.sql` 導入初始商品資料

3. **創建管理員帳號**
   - 執行 `pnpm --filter auth-service create-admin`

## 🔗 相關文件

- 詳細部署指南：請參考 [DEPLOYMENT.md](./DEPLOYMENT.md)
- 本地開發指南：請參考 [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md)
