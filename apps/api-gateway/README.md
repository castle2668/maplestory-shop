# API Gateway

API 閘道器，使用 NestJS 作為 HTTP 服務，連接各個 microservices。

## 功能

- 提供 HTTP REST API
- 連接 auth-service microservice
- 處理認證相關請求

## 環境變數

- `PORT`: 服務端口（預設: `2669`）
- `AUTH_SERVICE_PORT`: Auth Service TCP 端口（預設: `2670`）
- `AUTH_SERVICE_HOST`: Auth Service 主機地址（預設: `localhost`）

## 啟動服務

```bash
# 安裝依賴
pnpm install

# 開發模式
pnpm dev

# 建置
pnpm build

# 生產模式
pnpm start
```

服務會在 `http://localhost:2669` 啟動。

## API 端點

### 登入

```bash
POST /auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

### 登出

```bash
POST /auth/logout
Content-Type: application/json

{
  "token": "your-jwt-token"
}
```

### 驗證 Token

```bash
POST /auth/validate
Content-Type: application/json

{
  "token": "your-jwt-token"
}
```
