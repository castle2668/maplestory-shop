// @ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactStrictMode: process.env.NODE_ENV !== 'development', // 生產環境開啟 React 嚴格模式
}

module.exports = nextConfig
