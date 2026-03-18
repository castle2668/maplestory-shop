# TODO - MapleStory Shop 改善計畫

依優先度與類別整理，逐步完成。

---

## Phase 1：程式碼品質與穩定性

### 測試覆蓋率

- [x] 後端：Auth Service 單元測試（15 tests）
- [x] 後端：Cart Service 單元測試（17 tests）
- [x] 後端：Orders Service 單元測試（15 tests）
- [x] 後端：Products Service 單元測試（14 tests）
- [x] 後端：Coupons Service 單元測試（16 tests）
- [ ] 後端：E2E 測試 - 完整購物流程（登入→加入購物車→結帳→付款）
- [ ] 前端：Context 測試（GlobalContext 購物車操作、ProductsContext 分頁）
- [ ] 前端：關鍵元件測試（Header、CartItemsTable、Pagination）
- [ ] 前端：API Route 測試（proxy 行為、錯誤回傳）
- [ ] 目標：後端覆蓋率 60%+，前端覆蓋率 40%+

### 錯誤處理

- [x] 前端：為各路由群組加入 `error.tsx` 錯誤邊界（`(main)/error.tsx`、`admin/error.tsx`）
- [x] 前端：Context 中的 API 錯誤改用結構化處理，取代 `console.error`
- [x] 後端：擴充 HttpExceptionFilter 處理更多 Prisma 錯誤碼（P2003、P2014、P2021、P2022）
- [x] 後端：加入 request/response logging middleware（pino-http）

### 日誌系統

- [x] 後端：導入結構化日誌（nestjs-pino）
- [x] 後端：加入 correlation ID middleware，串聯請求鏈路
- [x] 後端：依環境分級日誌輸出（dev: debug, prod: warn+）

### 型別安全

- [x] 前端：`apiClient.ts` 中的 `any` 型別全部替換為 shared-types 介面
- [x] 後端：環境變數加入 Zod schema 驗證（ConfigModule.forRoot）
- [x] 後端：Swagger DTO 補齊 `@ApiProperty` 裝飾器（9 個 DTO）

---

## Phase 2：安全性與基礎建設

### 認證與安全

- [ ] 後端：Admin 白名單改為資料庫驅動，新增管理員管理介面，移除 `auth.service.ts` 硬編碼
- [ ] 後端：登出時撤銷 Refresh Token（目前 token 到期前仍有效）
- [ ] CI：加入 dependency audit（`pnpm audit` 或 Snyk）
- [ ] CI：加入 SAST 靜態安全掃描

### CI/CD 強化

- [ ] CI：加入 bundle size 監控，PR 中顯示前後差異
- [ ] CI：加入 Lighthouse CI 效能檢查
- [ ] CI：加入無障礙自動測試（axe-core）

### 環境設定

- [ ] 後端：移除硬編碼的 fallback 值（如 `localhost:3000`），統一由 env 管理
- [ ] 建立 `.env.example` 完整範本，含所有必要變數與說明

---

## Phase 3：功能擴展

### 訂單功能

- [ ] 訂單狀態機：`isPaid` 改為 `status` 欄位（pending → paid → processing → shipped → completed → cancelled）
- [ ] 訂單查詢：前台「我的訂單」支援狀態篩選與搜尋
- [ ] 付款整合：串接 Stripe Test Mode（測試卡號模擬付款流程）

### 管理後台

- [ ] 後台：訂單匯出 CSV/Excel
- [ ] 後台：商品批次操作（批次上架/下架）

---

## Phase 4：效能與體驗優化

### 效能

- [ ] 後端：熱門商品查詢加入快取（Redis 或 in-memory）
- [ ] 後端：檢查 N+1 查詢問題（購物車、訂單的 include 優化）
- [ ] 前端：商品圖片全面改用 Next.js `<Image>` 元件（自動最佳化）
- [ ] 前端：API 請求加入 client-side cache（SWR 或 React Query 取代 Context fetch）

### SEO

- [ ] 前端：商品詳情頁加入 JSON-LD 結構化資料（Product schema）
- [ ] 前端：產生 `sitemap.xml` 與 `robots.txt`
- [ ] 前端：各頁面完善 Open Graph / Twitter Card metadata

### 無障礙（Accessibility）

- [ ] WCAG 2.1 AA 稽核：色彩對比、鍵盤導覽、focus 樣式
- [ ] 表單 focus management 與錯誤提示的 ARIA live region
- [ ] 圖片 alt text 強制檢查
- [ ] 螢幕閱讀器測試（購物車更新、通知等動態內容）

---

## Phase 5：進階功能（Nice to Have）

- [ ] PWA 支援：離線瀏覽商品、推播通知
- [ ] Email 通知：訂單確認信、出貨通知（Resend / Nodemailer）
- [ ] Webhook 事件系統：訂單狀態變更時觸發外部通知
- [ ] E2E 自動化：Playwright 完整使用者流程測試
- [ ] 負載測試：k6 / Artillery 壓力測試基準
