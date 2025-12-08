// @ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactStrictMode: process.env.NODE_ENV !== 'development', // 生產環境開啟 React 嚴格模式
  // 在開發環境禁用圖片優化，提升載入速度並避免連接問題
  images: {
    unoptimized: process.env.NODE_ENV === 'development',
  },
  // 啟用 standalone 輸出模式，用於 Docker 部署優化（僅在生產環境）
  ...(process.env.NODE_ENV === 'production' && { output: 'standalone' }),
}

module.exports = nextConfig
