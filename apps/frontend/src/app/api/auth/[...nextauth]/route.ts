import axios from 'axios'
import NextAuth, { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

// 取得 API Gateway 的 URL
const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:2669'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('請輸入電子郵件和密碼')
        }

        try {
          // 呼叫後端 API 進行登入
          const response = await axios.post(
            `${API_GATEWAY_URL}/api/auth/login`,
            {
              email: credentials.email,
              password: credentials.password,
            },
            {
              headers: {
                'Content-Type': 'application/json',
              },
            }
          )

          if (response.data && response.data.access_token) {
            return {
              id: response.data.user.id,
              email: response.data.user.email,
              name: response.data.user.name,
              accessToken: response.data.access_token,
            }
          }

          return null
        } catch (error: any) {
          throw new Error(
            error.response?.data?.message || '登入失敗，請檢查您的帳號密碼'
          )
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // 首次登入時，將 accessToken 存入 token
      if (user) {
        token.accessToken = (user as any).accessToken
        token.id = user.id
        token.name = user.name
      }
      return token
    },
    async session({ session, token }) {
      // 將 token 中的資訊存入 session
      if (token) {
        session.accessToken = token.accessToken as string
        session.user.id = token.id as string
        session.user.name = token.name as string
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 小時
  },
  secret: process.env.NEXTAUTH_SECRET || 'your-secret-key-change-in-production',
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
