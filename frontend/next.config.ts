import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: process.env.NODE_ENV !== 'development',
  output: 'standalone', // Docker 部署用
}

export default nextConfig
