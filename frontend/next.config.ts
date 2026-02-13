import { withSentryConfig } from '@sentry/nextjs'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: process.env.NODE_ENV !== 'development',
  output: 'standalone', // Docker 部署用
}

export default withSentryConfig(nextConfig, {
  // 自動上傳 source map 到 Sentry（需要 SENTRY_AUTH_TOKEN）
  silent: !process.env.CI,
  // Build 完成後刪除 source map，不暴露在客戶端
  sourcemaps: {
    deleteSourcemapsAfterUpload: true,
  },
})
