import NextAuth from 'next-auth'
import type { JWT } from 'next-auth/jwt'
import Google from 'next-auth/providers/google'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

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

    const data = await response.json()

    return {
      ...token,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      accessTokenExpires: Date.now() + 15 * 60 * 1000, // 15 分鐘後過期
      user: {
        ...data.user,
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

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  events: {
    async signOut() {
      // NextAuth 登出時，通知後端
      try {
        await fetch(`${BACKEND_URL}/v1/auth/logout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      } catch (error) {
        console.error('Failed to logout from backend:', error)
      }
    },
  },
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
            const data = await response.json()
            // 將後端返回的 accessToken、refreshToken 存入 NextAuth JWT token 中
            token.accessToken = data.accessToken
            token.refreshToken = data.refreshToken
            token.accessTokenExpires = Date.now() + 15 * 60 * 1000 // 15 分鐘後過期
            token.user = {
              ...data.user,
              image: profile.picture, // Google 頭像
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
      session.user = token.user as typeof session.user
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
