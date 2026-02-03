import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { PrismaService } from '../prisma/prisma.service'

// 管理員 email 白名單
const ADMIN_EMAILS = ['castle2668@gmail.com']

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // 註冊
  async register(email: string, password: string, name?: string) {
    // 檢查 email 是否已存在
    const existing = await this.prisma.user.findUnique({ where: { email } })
    if (existing) {
      throw new ConflictException('Email 已被註冊')
    }

    // 加密密碼
    const hashedPassword = await bcrypt.hash(password, 10)

    // 建立用戶
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    })

    return { id: user.id, email: user.email, name: user.name }
  }

  // 登入
  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user || !user.password) {
      throw new UnauthorizedException('帳號或密碼錯誤')
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      throw new UnauthorizedException('帳號或密碼錯誤')
    }

    // 產生 JWT Token
    const payload = { sub: user.id, email: user.email, role: user.role }
    const accessToken = this.jwtService.sign(payload)

    return { accessToken }
  }

  // Google OAuth 登入/註冊
  async googleOAuth(email: string, googleId: string, name?: string) {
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
    const payload = { sub: user.id, email: user.email, role: user.role }
    const accessToken = this.jwtService.sign(payload)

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
