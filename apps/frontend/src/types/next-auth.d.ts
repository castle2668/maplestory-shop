import 'next-auth'

declare module 'next-auth' {
  interface Session {
    accessToken: string
    refreshToken: string
    accessTokenExpires: number
    error?: string
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      role: 'USER' | 'ADMIN'
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string
    refreshToken?: string
    accessTokenExpires?: number
    error?: string
    user?: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      role: 'USER' | 'ADMIN'
    }
  }
}
