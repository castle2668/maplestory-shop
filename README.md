# 楓之谷商城 (MapleStory Shop)

歡迎來到楓之谷商城，這是我的電商網站作品，裡面充滿著我對前端開發與 MapleStory 的熱愛 🍁

## 📁 專案結構簡介

本專案採用 Monorepo 架構，分為：

- `frontend/`：Next.js 前端專案，負責網站 UI 與互動
- `backend/`：NestJS 後端專案，負責 API 與資料庫

## 🚀 安裝與啟動

1. 啟動資料庫：

   ```bash
   docker compose up -d
   ```

2. 安裝依賴：

   ```bash
   pnpm install
   ```

3. 啟動前後端（開發模式）：

   ```bash
   pnpm dev
   ```

## 🛠 技術總覽

- 前端：Next.js 16、React 19、TypeScript、Material-UI (MUI)、NextAuth、Axios、i18next、Swiper
- 後端：NestJS、Prisma、TypeScript、PostgreSQL、Passport + JWT、Swagger
- 開發工具：pnpm、TurboRepo、Docker

## 🌐 部署架構

本專案部署於三個平台：

- **Neon** — PostgreSQL 雲端資料庫
- **Zeabur** — 後端 NestJS API 服務
- **Vercel** — 前端 Next.js 網站

### Neon（Database）

建立 PostgreSQL 資料庫後，取得連線字串填入 Zeabur 的 `DATABASE_URL`。

### Zeabur（Backend）

| 環境變數 | 說明 |
|---------|------|
| `DATABASE_URL` | Neon PostgreSQL 連線字串 |
| `JWT_SECRET` | JWT 簽名密鑰 |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `FRONTEND_URL` | Vercel 前端網址（CORS 設定用） |
| `PORT` | 服務埠號（Zeabur 設為 `8080`） |
| `PASSWORD` | Zeabur 平台存取密碼（非程式碼使用） |

### Vercel（Frontend）

| 環境變數 | 說明 |
|---------|------|
| `BACKEND_URL` | Zeabur 後端 API 網址 |
| `NEXTAUTH_URL` | Vercel 前端網址 |
| `NEXTAUTH_SECRET` | NextAuth 加密密鑰 |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |

## 🔍 Introduction | 前端畫面介紹

### 過場動畫

![聖誕綠水靈](frontend/public/images/GIFs/KingSlime.gif)

### 首頁畫面

![首頁畫面](https://i.imgur.com/0SbH3Zd.png)

### 商品列表

![商品列表](https://i.imgur.com/D1mpMiB.png)

### 購物車

![購物車](https://i.imgur.com/4eMeQhm.png)

### 管理員登入介面

![管理員登入介面](https://i.imgur.com/4fnFIn9.png)

### 懸浮購物車

![懸浮購物車 Icon](https://truth.bahamut.com.tw/s01/201703/fba8911b1056d239f4d56cc23bfe2e01.GIF)

![懸浮購物車介面](https://i.imgur.com/sun6CtR.png)

### 確認訂單畫面

![準備付款](https://i.imgur.com/5Et22Gd.png)

### 付款成功畫面

![付款成功](https://i.imgur.com/X45F7zg.png)

### 後台介面

![後台](https://i.imgur.com/EimA1IQ.png)

其餘更多細節部分，歡迎至 Demo 網站觀看：<https://sealman234.github.io/MapleStoryShopV4/>

## ✏️ Change Log | 更新日誌

### 2020

- [2020/01/22]：完成 Vue Router 路由配置
- [2020/01/24]：建立前台初始版型
- [2020/01/26]：新增商品列表的響應式排版
- [2020/01/27]：修正 Navbar 錯誤
- [2020/01/28]：完善商品列表頁面
- [2020/01/29]：新增頁碼至商品列表頁面、新增個別商品頁面
- [2020/02/01]：完成首頁
- [2020/02/03]：修改地板元件與讀取效果的樣式，新增 Footer 的版權聲明
- [2020/02/04]：完成購物車頁面、結帳頁面、後台頁面
- [2020/02/05]：完成登入頁面
- [2020/02/07]：新增打字動畫，首頁新增顧客評價區塊
- [2020/02/09]：新增懸浮購物車元件與 AlertMessage 功能
- [2020/02/10]：為 GitHub 的 Repository 新增 README，部署 GitHub Pages
- [2020/02/12]：升級 Vue CLI 版本並加入 ESLint (Airbnb)
- [2020/02/13]：前台畫面修改與調整
- [2020/02/15]：修正套件未正確載入的問題，修改產品詳細頁的畫面
- [2020/02/16]：修改購物車與行動版的畫面
- [2020/03/12]：完成 Vue CLI 4 + Vuex 的版本

### 2021

- [2021/01/17]：檢查更新專案內的套件
- [2021/01/18]：使用 Axios instance 的寫法串接 API，並重構 Vuex 模組化
- [2021/04/25]：設置 ESLint 搭配 Vue.js Style Guide
- [2021/04/26]：修改專案 SCSS 設定
- [2021/04/27]：VeeValidate V2 to V3 Upgrade

### 2023

- [2023/03/22]：Fix Security Vulnerabilities
- [2023/03/23]：Downgrade to Node 14

### 2024

- [2024/11/25]：遷移到 Next.js 16 + React 19
- [2024/11/25]：使用 TypeScript 重寫所有組件
- [2024/11/25]：從 Vuex 遷移到 React Context API
- [2024/11/25]：從 Bootstrap 遷移到 Material-UI (MUI)
- [2024/11/25]：使用 Next.js App Router 重構路由系統

## 🎨 Sources | 圖片來源

- [Google](https://www.google.com/)
- [MapleStory.Wiki](https://maplestory.wiki/)
- [The Spriters Resource](https://www.spriters-resource.com/)
- [【楓之谷】遊戲 GIF @ Raccoon :: 痞客邦 ::](https://a60814billy.pixnet.net/blog/post/25237273)
- [HipWallpaper](https://hipwallpaper.com/)
- [新楓之谷透視鏡](http://gametsg.techbang.com/maplestory/)
- [RE:【情報】春風櫻爛漫，楓谷抽福袋](https://forum.gamer.com.tw/Co.php?bsn=7650&sn=6222785)
- [新楓之谷 maplestory 中文官方網站—最團結的冒險！](https://tw.beanfun.com/maplestory/main.aspx)

## 🍁 About Shop | 關於楓之谷電商

- 網站名稱：MapleStory Shop
- 網站描述：楓之谷電子商務網站
- 網站網址：<https://maplestory-shop.vercel.app/>
- 網站狀態：開發中

## 🍔 About Author | 關於作者

- 暱稱：Sean Huang
- 描述：你不需要很厲害才能開始，但你需要開始才會很厲害
- 狀態：前端菜鳥一枚
- 專業：前端開發與資訊管理
- 信箱：[castle2668@gmail.com](mailto:castle2668@gmail.com)

## 📎 Statement | 聲明

本作品內的圖片與內容，純粹為個人練習前端使用，不做任何商業用途。
