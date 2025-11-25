/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [],
  },
  env: {
    NEXT_PUBLIC_APIPATH:
      process.env.NEXT_PUBLIC_APIPATH || 'https://vue-course-api.hexschool.io',
    NEXT_PUBLIC_CUSTOMPATH: process.env.NEXT_PUBLIC_CUSTOMPATH || 'sealman234',
  },
}

module.exports = nextConfig
