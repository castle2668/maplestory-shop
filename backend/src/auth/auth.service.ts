import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { OAuth2Client } from 'google-auth-library'
import { PrismaService } from '../prisma/prisma.service'

// 管理員 email 白名單
const ADMIN_EMAILS = ['castle2668@gmail.com']

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID')
    if (!clientId) {
      throw new Error('GOOGLE_CLIENT_ID environment variable must be set')
    }
    this.googleClient = new OAuth2Client(clientId)
  }

  // 驗證 Google ID Token
  private async verifyGoogleToken(idToken: string) {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
      })
      const payload = ticket.getPayload()
      if (!payload) {
        throw new UnauthorizedException('Invalid Google token payload')
      }
      return payload
    } catch {
      throw new UnauthorizedException('Invalid Google token')
    }
  }

  // Google OAuth 登入/註冊
  async googleOAuth(idToken: string) {
    // 驗證 Google ID Token
    const googlePayload = await this.verifyGoogleToken(idToken)

    // 從已驗證的 token 中提取資料
    const email = googlePayload.email
    const googleId = googlePayload.sub
    const name = googlePayload.name

    if (!email || !googleId) {
      throw new UnauthorizedException('Invalid token payload')
    }

    // 判斷是否為管理員
    const isAdmin = ADMIN_EMAILS.includes(email)
    const role = isAdmin ? 'ADMIN' : 'USER'

    // 先用 googleId 找用戶
    let user = await this.prisma.user.findUnique({ where: { googleId } })

    if (!user) {
      // 用 email 找（可能是之前用密碼註冊的用戶）
      user = await this.prisma.user.findUnique({ where: { email } })

      if (user) {
        // 已有帳號，綁定 googleId 並更新 role
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { googleId, name: user.name || name, role },
        })
      } else {
        // 新用戶，建立帳號
        user = await this.prisma.user.create({
          data: {
            email,
            googleId,
            name,
            role,
          },
        })
      }
    } else if (user.role !== role) {
      // 更新 role（如果白名單有變動）
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { role },
      })
    }

    // 產生 JWT Token
    const jwtPayload = { sub: user.id, email: user.email, role: user.role }
    const accessToken = this.jwtService.sign(jwtPayload)

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    }
  }

  // 取得用戶資料
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    })
    return user
  }
}
