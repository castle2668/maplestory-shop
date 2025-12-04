# ============================================
# 第一階段：建置階段 (Builder Stage)
# ============================================
FROM node:20-alpine AS builder

# 設定工作目錄
WORKDIR /app

# 宣告建置參數（移到前面，方便管理）
ARG NEXT_PUBLIC_FIREBASE_API_KEY
ARG NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
ARG NEXT_PUBLIC_FIREBASE_PROJECT_ID
ARG NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
ARG NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
ARG NEXT_PUBLIC_FIREBASE_APP_ID
ARG FIREBASE_ADMIN_SERVICE_ACCOUNT

# 將 ARG 轉換為 ENV，讓 Next.js 在建置時可以使用
ENV NEXT_PUBLIC_FIREBASE_API_KEY=$NEXT_PUBLIC_FIREBASE_API_KEY
ENV NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
ENV NEXT_PUBLIC_FIREBASE_PROJECT_ID=$NEXT_PUBLIC_FIREBASE_PROJECT_ID
ENV NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=$NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
ENV NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=$NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
ENV NEXT_PUBLIC_FIREBASE_APP_ID=$NEXT_PUBLIC_FIREBASE_APP_ID
ENV FIREBASE_ADMIN_SERVICE_ACCOUNT=$FIREBASE_ADMIN_SERVICE_ACCOUNT

# 複製 package.json 和 package-lock.json
# 這樣可以更好地利用 Docker 的層級快取
COPY package.json package-lock.json ./

# 安裝所有依賴（包含 devDependencies，因為建置時需要）
RUN npm ci

# 複製所有原始碼
COPY . .

# 建置 Next.js 應用程式
# 這會產生 .next 目錄，包含所有建置後的檔案
RUN npm run build

# ============================================
# 第二階段：生產階段 (Production Stage)
# ============================================
FROM node:20-alpine AS runner

# 設定工作目錄
WORKDIR /app

# 設定為生產環境
ENV NODE_ENV=production

# 建立非 root 使用者（安全性最佳實踐）
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# 複製 package.json 和 package-lock.json
COPY package.json package-lock.json ./

# 只安裝生產環境依賴（不包含 devDependencies）
# 使用 --ignore-scripts 跳過 prepare 腳本（husky 等開發工具）
RUN npm ci --only=production --ignore-scripts && \
    npm cache clean --force

# 從建置階段複製建置結果
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./

# 設定正確的檔案擁有者
RUN chown -R nextjs:nodejs /app

# 切換到非 root 使用者
USER nextjs

# 暴露端口（Next.js 預設使用 3000）
EXPOSE 3000

# 設定環境變數
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# 啟動 Next.js 應用程式
CMD ["npm", "start"]
