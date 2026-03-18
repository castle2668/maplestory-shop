# Backend Dockerfile - NestJS
# 從專案根目錄 build: docker build -f backend/Dockerfile .

# === Stage 1: 建置 ===
FROM node:20-alpine AS builder

WORKDIR /app

# 安裝 pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# 複製 workspace 設定
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json ./backend/
COPY backend/prisma ./backend/prisma/

# 安裝依賴
RUN pnpm install --frozen-lockfile --filter=backend

# 產生 Prisma Client
RUN cd backend && pnpm prisma generate

# 複製原始碼並編譯
COPY backend ./backend
RUN cd backend && pnpm build

# === Stage 2: 執行 ===
FROM node:20-alpine AS runner

WORKDIR /app

# 建立非 root 用戶
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs

# 只複製必要檔案
COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/node_modules ./node_modules
COPY --from=builder /app/backend/package.json ./
COPY --from=builder /app/backend/prisma ./prisma

# 環境變數
ENV NODE_ENV=production
ENV PORT=3001

USER nestjs

EXPOSE 3001

# 啟動前執行 migration，然後啟動應用
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
