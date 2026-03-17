# 認證與授權

> MapleStory Shop 的認證（Authentication）與授權（Authorization）機制說明。

## 認證架構總覽

```mermaid
sequenceDiagram
    actor User as 使用者
    participant FE as Next.js Frontend
    participant NA as NextAuth
    participant BE as NestJS Backend
    participant DB as PostgreSQL

    User->>FE: 點擊 Google 登入
    FE->>NA: 發起 Google OAuth
    NA->>NA: Google OAuth 流程
    NA-->>FE: 取得 Google ID Token
    FE->>BE: POST /v1/auth/oauth/google
    BE->>BE: 驗證 Google ID Token
    BE->>DB: 查詢或建立使用者
    DB-->>BE: 使用者資料
    BE->>DB: 儲存 Refresh Token
    BE-->>FE: accessToken + refreshToken + user
    FE->>NA: 存入 NextAuth Session（加密 Cookie）
    Note over User,DB: 後續所有請求帶上 Authorization: Bearer {accessToken}
```

## Google OAuth 登入流程

### 前端（NextAuth）

1. 使用者點擊 Google 登入按鈕。
2. NextAuth Google Provider 處理 OAuth 流程，取得 Google ID Token。
3. NextAuth `jwt` callback 將 ID Token 傳送至後端 `POST /v1/auth/oauth/google`。
4. 後端回傳 `accessToken`、`refreshToken` 與使用者資料。
5. 所有 token 存入 NextAuth JWT（加密 HTTP-only Cookie），**不使用 localStorage**。

### 後端（NestJS）

1. **驗證 Google Token** — 使用 `google-auth-library` 的 `OAuth2Client.verifyIdToken()` 驗證合法性。
2. **提取使用者資訊** — 從 Payload 取得 `email`、`googleId`、`name`。
3. **查詢或建立使用者** — 以 `googleId` 查詢，若不存在則以 `email` 查詢（支援帳號綁定），最後才建立新帳號。
4. **角色判定** — 比對 `ADMIN_EMAILS` 白名單，決定角色為 `ADMIN` 或 `USER`。
5. **簽發 Token** — 產生 JWT Access Token（15 分鐘）與 Refresh Token（7 天）。

```mermaid
flowchart TD
    A[收到 Google ID Token] --> B[verifyGoogleToken]
    B --> C[提取 email / googleId / name]
    C --> D{以 googleId 查詢}
    D -- 找到 --> G{角色是否需更新？}
    D -- 未找到 --> E{以 email 查詢}
    E -- 找到 --> F[綁定 googleId 至現有帳號]
    E -- 未找到 --> H[建立新使用者]
    F --> G
    H --> G
    G --> I[簽發 Access Token + Refresh Token]
    I --> J[回傳至前端]
```

## Token 機制

### Access Token

| 項目 | 說明 |
|------|------|
| 格式 | JWT（JSON Web Token） |
| 有效期 | 15 分鐘 |
| Payload | `sub`（使用者 ID）、`email`、`role` |
| 傳遞方式 | `Authorization: Bearer {token}` |
| 簽名密鑰 | 環境變數 `JWT_SECRET` |

### Refresh Token

| 項目 | 說明 |
|------|------|
| 格式 | 隨機 hex 字串（32 bytes = 64 字元） |
| 有效期 | 7 天 |
| 儲存位置 | 後端 PostgreSQL `refresh_tokens` 資料表 |
| 傳遞方式 | NextAuth Session（加密 Cookie） |

## Refresh Token Rotation

本專案實作 **Refresh Token Rotation**（刷新令牌輪換）機制，這是 OAuth 2.0 安全最佳實踐之一。

### 什麼是 Token Rotation？

傳統做法中，一組 Refresh Token 在有效期內可以反覆使用。Token Rotation 則要求：**每次使用 Refresh Token 換取新 Access Token 時，舊的 Refresh Token 立即作廢，同時簽發一組全新的 Refresh Token。**

### 為什麼需要 Token Rotation？

```mermaid
sequenceDiagram
    participant Attacker as ❌ 攻擊者
    participant User as ✅ 合法使用者
    participant Server as 伺服器

    Note over Attacker,Server: 情境：攻擊者竊取了 Refresh Token

    Attacker->>Server: 用竊取的 Refresh Token 換 Token
    Server-->>Attacker: 新 Access Token + 新 Refresh Token B
    Server->>Server: 舊 Refresh Token A 已作廢

    User->>Server: 用原本的 Refresh Token A 換 Token
    Server-->>User: ❌ 失敗（Token 已被使用過）
    Note over User,Server: 使用者發現異常，重新登入
    Note over Attacker,Server: 攻擊者的 Token B 在使用者重新登入後也會失效
```

**核心價值：**

- **縮短攻擊窗口** — 被盜的 token 只能用一次，而非整個有效期。
- **異常偵測** — 當合法使用者嘗試使用已被消耗的 token 時，系統能察覺帳號可能被盜用。
- **降低風險** — 即使 token 外洩，攻擊者與合法使用者會「搶用」token，最終觸發異常。

### 實作流程

```mermaid
flowchart TD
    A[前端發送 Refresh Token] --> B{Token 存在於資料庫？}
    B -- 否 --> C[❌ 401 Invalid refresh token]
    B -- 是 --> D{Token 是否過期？}
    D -- 是 --> E[刪除過期 Token]
    E --> F[❌ 401 Refresh token expired]
    D -- 否 --> G[🗑️ 刪除舊 Refresh Token]
    G --> H[簽發新 Access Token - 15 分鐘]
    H --> I[簽發新 Refresh Token - 7 天]
    I --> J[新 Refresh Token 存入資料庫]
    J --> K[✅ 回傳新 accessToken + refreshToken]
```

## 自動刷新機制（前端）

NextAuth 的 `jwt` callback 在每次 session 請求時自動處理 token 刷新：

```
NextAuth jwt callback 執行
    │
    ├─ 首次登入？ → 呼叫後端 OAuth 端點取得 token
    │
    └─ 非首次登入
         │
         ├─ Access Token 有效且距過期 > 60 秒 → 直接回傳
         │
         └─ Access Token 即將過期或已過期
              │
              └─ 呼叫 POST /v1/auth/refresh → 取得新 token 組
```

**關鍵設計：** 提前 **60 秒** 觸發刷新，避免 token 在請求途中過期。

## 授權（Authorization）

### 角色定義

| 角色 | 說明 | 判定方式 |
|------|------|----------|
| `USER` | 一般使用者 | 預設角色 |
| `ADMIN` | 管理員 | email 在 `ADMIN_EMAILS` 白名單中 |

### Guard 機制

後端使用 NestJS Guard 進行路由保護：

| Guard | 裝飾器 | 說明 |
|-------|--------|------|
| `JwtAuthGuard` | `@UseGuards(JwtAuthGuard)` | 驗證 JWT 有效性，需登入 |
| `AdminGuard` | `@UseGuards(JwtAuthGuard, AdminGuard)` | 額外檢查 `role === 'ADMIN'` |

**JwtAuthGuard** 繼承 Passport 的 `AuthGuard('jwt')`，搭配 `JwtStrategy` 自動從 `Authorization` header 提取並驗證 JWT，驗證成功後將使用者資訊注入 `request.user`。

**AdminGuard** 從 `request.user` 取得角色資訊，若非 `ADMIN` 則回傳 `403 Forbidden`。

### API 保護層級

| 層級 | 範例端點 | 說明 |
|------|----------|------|
| 公開 | `GET /v1/products` | 無需認證 |
| 需登入 | `GET /v1/cart`、`POST /v1/orders` | 需要有效的 JWT |
| 管理員 | `POST /v1/admin/products` | 需要 JWT + ADMIN 角色 |

## 速率限制

認證相關端點皆有獨立的速率限制，防止暴力攻擊：

| 端點 | 限制 |
|------|------|
| `POST /v1/auth/oauth/google` | 每分鐘 5 次 |
| `POST /v1/auth/refresh` | 每分鐘 10 次 |
| `POST /v1/auth/logout` | 每分鐘 20 次 |

## 安全設計總結

| 措施 | 說明 |
|------|------|
| Token Rotation | 每次刷新時舊 token 作廢，簽發全新 token |
| 資料庫持久化 | Refresh Token 存於 PostgreSQL，可隨時撤銷 |
| 短期 Access Token | 15 分鐘有效期，減少外洩風險 |
| 加密儲存 | Token 存於 NextAuth 加密 HTTP-only Cookie |
| 速率限制 | 防止暴力攻擊與 token 濫用 |
| Cascade 刪除 | 使用者刪除時，關聯的 Refresh Token 一併清除 |
| Helmet | 後端設定安全性 HTTP 標頭 |
