/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [],
  },
  env: {
    NEXT_PUBLIC_APIPATH: process.env.NEXT_PUBLIC_APIPATH || '',
    NEXT_PUBLIC_CUSTOMPATH: process.env.NEXT_PUBLIC_CUSTOMPATH || '',
  },
}

module.exports = nextConfig
