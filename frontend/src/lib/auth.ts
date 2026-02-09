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
      // NextAuth 登出時，通知後端
      try {
        await fetch(`${BACKEND_URL}/auth/logout`, {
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
      // 首次登入時，呼叫 backend 取得 JWT
      if (account && profile) {
        try {
          // 將 Google 的 id_token 傳給後端驗證
          const response = await fetch(`${BACKEND_URL}/auth/oauth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idToken: account.id_token,
            }),
          })

          if (response.ok) {
            const data = await response.json()
            // 將後端返回的 accessToken 存入 NextAuth JWT token 中
            token.accessToken = data.accessToken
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
      // 將 accessToken 和用戶資料放到 session 中
      session.accessToken = token.accessToken as string
      session.user = token.user as typeof session.user
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
