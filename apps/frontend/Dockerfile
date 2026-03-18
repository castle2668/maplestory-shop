# Frontend Dockerfile - Next.js
# 從專案根目錄 build: docker build -f frontend/Dockerfile .

# === Stage 1: 安裝依賴 ===
FROM node:20-alpine AS deps

WORKDIR /app

# 安裝 pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# 複製 workspace 設定
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY frontend/package.json ./frontend/

# 安裝依賴
RUN pnpm install --frozen-lockfile --filter=maplestory-shop

# === Stage 2: 建置 ===
FROM node:20-alpine AS builder

WORKDIR /app

# 安裝 pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/frontend/node_modules ./frontend/node_modules
COPY frontend ./frontend
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# 設定建置時環境變數
ENV NEXT_TELEMETRY_DISABLED=1

# 建置
RUN cd frontend && pnpm build

# === Stage 3: 執行 ===
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# 建立非 root 用戶
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# 複製必要檔案
COPY --from=builder /app/frontend/public ./public
COPY --from=builder /app/frontend/.next/standalone ./
COPY --from=builder /app/frontend/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
