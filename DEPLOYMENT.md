# Digital Ocean 部署指南

本文件說明如何將楓之谷商城部署到 Digital Ocean App Platform。

## 📋 前置需求

1. Digital Ocean 帳號
2. GitHub 儲存庫已設定完成
3. Digital Ocean CLI 工具（可選，用於自動化部署）

## 🚀 部署步驟

### 方法一：使用 Digital Ocean 控制台（推薦）

1. **登入 Digital Ocean 控制台**
   - 前往 [Digital Ocean App Platform](https://cloud.digitalocean.com/apps)

2. **建立新應用程式**
   - 點擊「Create App」
   - 選擇「GitHub」作為來源
   - 授權 Digital Ocean 存取您的 GitHub 儲存庫
   - 選擇 `castle2668/maplestory-shop` 儲存庫
   - 選擇分支 `feature/monorepo`

3. **配置應用程式**
   - Digital Ocean 會自動偵測 `.do/app.yaml` 配置檔案
   - 或手動配置每個服務（見下方手動配置說明）

4. **設定環境變數**
   - 在每個服務的環境變數設定中，添加以下必要的 SECRET 變數：
     - `JWT_SECRET`: JWT 簽章密鑰
     - `NEXTAUTH_SECRET`: NextAuth.js 密鑰
     - `NEXTAUTH_URL`: 前端應用程式的完整 URL
     - `REDIS_HOST`: Redis 資料庫主機（如果使用 Managed Redis）
     - `REDIS_PASSWORD`: Redis 密碼（如果使用 Managed Redis）

5. **建立資料庫**
   - 在 App Platform 中建立 PostgreSQL 資料庫
   - 或使用現有的 Managed Database
   - 確保資料庫連線資訊正確設定

6. **建立 Redis（可選）**
   - 在 Digital Ocean 控制台建立 Managed Redis 資料庫
   - 記錄連線資訊並設定到 `shop-service` 的環境變數

7. **部署**
   - 點擊「Create Resources」開始部署
   - 等待建置和部署完成

### 方法二：使用 Digital Ocean CLI

1. **安裝 Digital Ocean CLI**

   ```bash
   brew install doctl
   ```

2. **驗證 CLI**

   ```bash
   doctl auth init
   ```

3. **部署應用程式**
   ```bash
   doctl apps create --spec .do/app.yaml
   ```

## 🔧 服務配置說明

### API Gateway

- **端口**: 2669
- **路徑**: `/api`
- **依賴**: Auth Service、Shop Service

### Auth Service

- **端口**: 2670
- **功能**: 使用者認證和授權
- **依賴**: PostgreSQL 資料庫

### Shop Service

- **端口**: 2671
- **功能**: 商品、購物車、訂單管理
- **依賴**: PostgreSQL 資料庫、Redis 快取

### Frontend

- **端口**: 2668
- **路徑**: `/`
- **依賴**: API Gateway

## 🔐 環境變數設定

### 必要環境變數

#### API Gateway

```
JWT_SECRET=<your-jwt-secret>
AUTH_SERVICE_HOST=<auth-service-private-ip>
AUTH_SERVICE_PORT=2670
SHOP_SERVICE_HOST=<shop-service-private-ip>
SHOP_SERVICE_PORT=2671
```

#### Auth Service

```
PORT=2670
DB_HOST=<database-host>
DB_PORT=5432
DB_USERNAME=<database-user>
DB_PASSWORD=<database-password>
DB_DATABASE=maplestory_shop
JWT_SECRET=<your-jwt-secret>
JWT_EXPIRES_IN=7d
```

#### Shop Service

```
PORT=2671
DB_HOST=<database-host>
DB_PORT=5432
DB_USERNAME=<database-user>
DB_PASSWORD=<database-password>
DB_DATABASE=maplestory_shop
REDIS_HOST=<redis-host>
REDIS_PORT=6379
REDIS_PASSWORD=<redis-password>
```

#### Frontend

```
PORT=2668
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=<your-nextauth-secret>
API_GATEWAY_URL=https://api-gateway-url.com
```

## 📊 資料庫設定

### PostgreSQL

1. **建立 Managed Database**
   - 在 Digital Ocean 控制台建立 PostgreSQL 資料庫
   - 選擇版本 16
   - 選擇適當的規格

2. **連線設定**
   - 使用 App Platform 的資料庫連線變數
   - 或手動設定環境變數

3. **執行資料庫遷移**
   - 首次部署後，需要執行資料庫遷移
   - 可以透過 App Platform 的 Console 執行

### Redis

1. **建立 Managed Redis**
   - 在 Digital Ocean 控制台建立 Redis 資料庫
   - 選擇適當的規格

2. **連線設定**
   - 設定 `REDIS_HOST`、`REDIS_PORT`、`REDIS_PASSWORD` 環境變數

## 🔄 持續部署

App Platform 支援自動部署：

- 當推送到指定的分支時，會自動觸發部署
- 可以在 `.do/app.yaml` 中設定 `deploy_on_push: true`

## 📝 監控和日誌

- **日誌**: 在 App Platform 控制台可以查看每個服務的日誌
- **監控**: App Platform 提供基本的監控指標
- **健康檢查**: 每個服務都配置了健康檢查端點

## 🐛 故障排除

### 建置失敗

- 檢查 `build_command` 是否正確
- 確認所有依賴都已安裝
- 查看建置日誌找出問題

### 服務無法啟動

- 檢查環境變數是否正確設定
- 確認資料庫連線是否正常
- 查看服務日誌

### 資料庫連線問題

- 確認資料庫防火牆規則允許 App Platform 連線
- 檢查資料庫認證資訊是否正確
- 確認使用 Private Network 連線（如果可用）

## 🔗 相關資源

- [Digital Ocean App Platform 文件](https://docs.digitalocean.com/products/app-platform/)
- [App Platform 配置參考](https://docs.digitalocean.com/products/app-platform/reference/app-spec/)
- [Managed Databases 文件](https://docs.digitalocean.com/products/databases/)

## 📞 支援

如有問題，請參考：

- Digital Ocean 支援中心
- 專案 GitHub Issues
