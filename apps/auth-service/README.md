# Auth Service

認證服務，使用 NestJS Microservices 架構。

## 功能

- 使用者登入（JWT token 生成）
- 使用者登出（Token 驗證）
- Token 驗證

## 環境變數

- `AUTH_SERVICE_PORT`: Auth Service TCP 端口（預設: `2670`）
- `JWT_SECRET`: JWT 密鑰（預設: `your-secret-key`）
- `JWT_EXPIRES_IN`: JWT 過期時間（預設: `24h`）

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

服務會在 `localhost:2670` 啟動（TCP）。

## 測試帳號

- Email: `admin@example.com`
- Password: `admin123`
