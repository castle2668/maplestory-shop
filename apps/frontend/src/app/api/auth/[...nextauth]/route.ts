import type { NextAuthOptions } from 'next-auth'
import NextAuth from 'next-auth'
import type { JWT } from 'next-auth/jwt'
import GoogleProvider from 'next-auth/providers/google'

// Google OIDC userinfo 原始回傳格式（picture 而非 image）
interface GoogleOIDCProfile {
  sub: string
  name: string
  email: string
  picture: string
}

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'
const ACCESS_TOKEN_TTL = 15 * 60 * 1000 // 15 分鐘

// 使用 Refresh Token 更新 Access Token
async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const response = await fetch(`${BACKEND_URL}/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        refreshToken: token.refreshToken,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to refresh token')
    }

    const json = await response.json()
    const result = json.data

    if (!result.accessToken || !result.refreshToken) {
      throw new Error('Invalid refresh response')
    }

    return {
      ...token,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      accessTokenExpires: Date.now() + ACCESS_TOKEN_TTL,
      user: {
        ...result.user,
        image: token.user?.image, // 保留 Google 頭像
      },
    }
  } catch (error) {
    console.error('Failed to refresh access token:', error)
    return {
      ...token,
      error: 'RefreshAccessTokenError',
    }
  }
}

const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      // 首次登入時，呼叫 backend 取得 JWT 和 Refresh Token
      if (account && profile) {
        try {
          // 將 Google 的 id_token 傳給後端驗證
          const response = await fetch(`${BACKEND_URL}/v1/auth/oauth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idToken: account.id_token,
            }),
          })

          if (response.ok) {
            const json = await response.json()
            const result = json.data
            // 將後端返回的 accessToken、refreshToken 存入 NextAuth JWT token 中
            token.accessToken = result.accessToken
            token.refreshToken = result.refreshToken
            token.accessTokenExpires = Date.now() + ACCESS_TOKEN_TTL
            token.user = {
              ...result.user,
              image: (profile as GoogleOIDCProfile).picture,
            }
          }
        } catch (error) {
          console.error('Failed to get backend token:', error)
        }
      }

      // 檢查 Access Token 是否即將過期（提前 1 分鐘更新）
      if (
        token.accessTokenExpires &&
        Date.now() < token.accessTokenExpires - 60000
      ) {
        // Access Token 仍然有效，直接返回
        return token
      }

      // Access Token 過期或即將過期，使用 Refresh Token 更新
      return refreshAccessToken(token)
    },
    async session({ session, token }) {
      // 將 accessToken、refreshToken 和用戶資料放到 session 中
      session.accessToken = token.accessToken as string
      session.refreshToken = token.refreshToken as string
      session.accessTokenExpires = token.accessTokenExpires as number
      if (token.error) {
        session.error = token.error as string
      }
      if (token.user) {
        session.user = token.user
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
