# 服務端口分配

本文件說明各個服務的端口分配。

## 端口分配表

| 服務             | 端口   | 類型 | 說明                              |
| ---------------- | ------ | ---- | --------------------------------- |
| **Frontend**     | `3000` | HTTP | Next.js 前端應用                  |
| **API Gateway**  | `3001` | HTTP | NestJS API 閘道器，提供 REST API  |
| **Auth Service** | `3002` | TCP  | NestJS Microservice，處理認證邏輯 |
| **Shop Service** | `3003` | TCP  | NestJS Microservice，處理商店邏輯 |

## 環境變數設定

### Frontend (apps/frontend/.env)

```env
# Next.js 預設使用 3000，可透過 PORT 環境變數修改
PORT=3000
```

### API Gateway (apps/api-gateway/.env)

```env
# API Gateway HTTP 服務端口
PORT=3001

# Auth Service 連線設定
AUTH_SERVICE_HOST=localhost
AUTH_SERVICE_PORT=3002

# Shop Service 連線設定
SHOP_SERVICE_HOST=localhost
SHOP_SERVICE_PORT=3003
```

### Auth Service (apps/auth-service/.env)

```env
# Auth Service TCP Microservice 端口
AUTH_SERVICE_PORT=3002

# JWT 設定
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h
```

### Shop Service (apps/shop-service/.env)

```env
# Shop Service TCP Microservice 端口
SHOP_SERVICE_PORT=3003
```

## 服務啟動順序

1. **Auth Service** (port 3002) - 必須先啟動
2. **Shop Service** (port 3003) - 必須先啟動
3. **API Gateway** (port 3001) - 依賴 Auth Service 和 Shop Service
4. **Frontend** (port 3000) - 可獨立啟動，但需要 API Gateway

## 注意事項

- 前端透過 API Gateway (3001) 與後端服務通訊
- API Gateway 透過 TCP (3002) 與 Auth Service 通訊
- API Gateway 透過 TCP (3003) 與 Shop Service 通訊
- 所有端口都可以透過環境變數修改
