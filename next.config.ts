import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: process.env.NODE_ENV !== 'development', // 生產環境開啟 React 嚴格模式
}

export default nextConfig
