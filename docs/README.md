# 📚 MapleStory Shop 技術文件

> 本目錄包含 MapleStory Shop 專案的完整技術文件。

## 文件索引

### 架構

- **[架構概覽](./architecture/README.md)** — Monorepo 結構、技術棧總覽、Shared Types、資料流與命名慣例
- **[前端實作](./architecture/frontend.md)** — Next.js App Router、路由系統、狀態管理、元件結構、樣式主題
- **[後端實作](./architecture/backend.md)** — NestJS 模組架構、API 端點、資料庫 Schema、DTO 驗證
- **[認證與授權](./architecture/authorization.md)** — Google OAuth 流程、JWT、Refresh Token Rotation、Guard 機制

### 維運

- **[部署指南](./deployment/README.md)** — 本地開發環境、雲端部署（Vercel + Render + Neon）、Docker、Google OAuth 設定
- **[Release 管理](./release/README.md)** — 分支策略、版本規範（SemVer）、發佈流程、Hotfix SOP
