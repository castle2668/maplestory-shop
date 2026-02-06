import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  events: {
    async signOut() {
      // NextAuth 登出時，呼叫後端清除 httpOnly cookie
      try {
        await fetch(`${BACKEND_URL}/auth/logout`, {
          method: 'POST',
          credentials: 'include',
        })
      } catch (error) {
        console.error('Failed to logout from backend:', error)
      }
    },
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      // 首次登入時，呼叫 backend 取得 JWT（會設置 httpOnly cookie）
      if (account && profile) {
        try {
          const response = await fetch(`${BACKEND_URL}/auth/oauth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include', // 允許接收和發送 cookie
            body: JSON.stringify({
              email: profile.email,
              googleId: profile.sub,
              name: profile.name,
            }),
          })

          if (response.ok) {
            const data = await response.json()
            // 後端已將 accessToken 存入 httpOnly cookie，這裡只存用戶資料
            token.user = {
              ...data.user,
              image: profile.picture, // Google 頭像
            }
          }
        } catch (error) {
          console.error('Failed to get backend token:', error)
        }
      }
      return token
    },
    async session({ session, token }) {
      // 只把用戶資料放到 session，accessToken 在 httpOnly cookie 中
      session.user = token.user as typeof session.user
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
