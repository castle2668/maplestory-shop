# Firebase 設定指南

本專案已從 Hexschool API 遷移到 Firebase，使用 Firebase Authentication 和 Cloud Firestore。

## 需要的 Firebase 服務

1. **Firebase Authentication** - 用於管理員登入
2. **Cloud Firestore** - 用於存儲商品、訂單、優惠券、購物車等資料
3. **圖片存儲** - 使用本地存儲（`public/uploads` 資料夾），不使用 Firebase Storage

## 設定步驟

### 1. 建立 Firebase 專案

1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 點擊「新增專案」
3. 輸入專案名稱
4. 選擇是否啟用 Google Analytics（可選）

### 2. 啟用 Firebase Authentication

1. 在 Firebase Console 中，進入「Authentication」
2. 點擊「開始使用」
3. 在「登入方法」標籤中，啟用「電子郵件/密碼」
4. 建立一個管理員帳號（用於後台登入）

### 3. 建立 Cloud Firestore 資料庫

1. 在 Firebase Console 中，進入「Firestore Database」
2. 點擊「建立資料庫」
3. 選擇「以測試模式啟動」（開發階段）
4. 選擇資料庫位置（建議選擇離您最近的區域）

### 4. 取得 Firebase 設定資訊

1. 在 Firebase Console 中，進入「專案設定」（齒輪圖示）
2. 在「一般」標籤中，找到「您的應用程式」區塊
3. 點擊「Web」圖示（</>）
4. 註冊應用程式（如果尚未註冊）
5. 複製 Firebase 設定資訊

### 5. 設定環境變數

在專案根目錄建立 `.env.local` 檔案：

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 6. 安裝 Firebase SDK

```bash
npm install firebase
```

### 7. 設定 Firestore 安全規則（開發階段）

在 Firestore Console 中，進入「規則」標籤，使用以下規則：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 允許讀取所有文件（開發階段）
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

**注意**：這是開發階段的規則，生產環境需要更嚴格的規則。

### 8. 建立上傳資料夾

確保 `public/uploads` 資料夾存在（圖片上傳 API 會自動建立）。

## 資料結構

### Products（商品）

```typescript
{
  id: string
  title: string
  category: string
  origin_price: number
  price: number
  unit: string
  imageUrl: string
  content: string
  description: string
  is_enabled: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### Orders（訂單）

```typescript
{
  id: string
  user: {
    name: string
    email: string
    tel: string
    address: string
  }
  products: Array<{
    product_id: string
    qty: number
  }>
  total: number
  is_paid: boolean
  status: 'pending' | 'paid' | 'shipped' | 'completed'
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### Coupons（優惠券）

```typescript
{
  id: string
  title: string
  code: string
  percent: number
  is_enabled: boolean
  due_date?: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### Cart（購物車）

```typescript
{
  id: string(userId)
  userId: string
  products: Array<{
    product_id: string
    qty: number
  }>
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

## 圖片上傳

圖片會上傳到 `public/uploads` 資料夾，並透過 `/uploads/{filename}` URL 存取。

**注意**：

- 在生產環境部署時，需要確保伺服器有寫入 `public/uploads` 的權限
- 如果使用 Vercel 等無伺服器平台，可能需要使用其他圖片存儲方案（如 Cloudinary 免費版）

## 測試

1. 啟動開發伺服器：`npm run dev`
2. 前往登入頁面：`/login`
3. 使用 Firebase Authentication 中建立的管理員帳號登入
4. 測試各項功能

## 遷移現有資料

如果需要從 Hexschool 遷移現有資料，可以：

1. 匯出 Hexschool 的資料
2. 使用 Firebase Console 的匯入功能，或
3. 撰寫遷移腳本將資料寫入 Firestore

## 注意事項

1. **免費額度**：Firebase 有免費額度，對於小型專案通常足夠使用
2. **安全規則**：生產環境務必設定適當的 Firestore 安全規則
3. **圖片存儲**：目前使用本地存儲，生產環境可能需要考慮其他方案
4. **認證**：目前使用 Firebase Auth，登入後會產生 token 存儲在 cookie 中
