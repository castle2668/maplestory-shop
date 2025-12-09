# ============================================
# 第一階段：建置階段 (Builder Stage)
# ============================================
FROM node:20-alpine AS builder

# 設定工作目錄
WORKDIR /app

# 宣告建置參數（如果需要其他環境變數，可以在這裡加入）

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

# 從建置階段複製 standalone 輸出
# standalone 模式已包含所有必要的依賴，無需安裝 node_modules
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# 切換到非 root 使用者
USER nextjs

# 暴露端口（Next.js 預設使用 2668）
EXPOSE 2668

# 設定環境變數
ENV PORT=2668
ENV HOSTNAME="0.0.0.0"

# 啟動 Next.js 應用程式（使用 standalone 模式中的 node server.js）
CMD ["node", "server.js"]
