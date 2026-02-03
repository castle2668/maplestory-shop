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
  callbacks: {
    async jwt({ token, account, profile }) {
      // 首次登入時，呼叫 backend 取得 JWT
      if (account && profile) {
        try {
          const response = await fetch(`${BACKEND_URL}/auth/oauth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: profile.email,
              googleId: profile.sub,
              name: profile.name,
            }),
          })

          if (response.ok) {
            const data = await response.json()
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
      // 把 backend JWT 和用戶資料放到 session
      session.accessToken = token.accessToken as string
      session.user = token.user as typeof session.user
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
