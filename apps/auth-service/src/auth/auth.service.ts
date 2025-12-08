import { Inject, Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as jwt from 'jsonwebtoken'

import { LoginDto } from './dto/login.dto'

@Injectable()
export class AuthService {
  // 暫時使用記憶體中的使用者資料，之後可以改為資料庫
  private readonly users = [
    {
      id: '1',
      email: 'admin@example.com',
      password:
        '$2b$10$rQZ8XK5Y5Y5Y5Y5Y5Y5Y5O5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y', // password: admin123
      name: 'Admin User',
    },
  ]

  private readonly jwtSecret: string
  private readonly jwtExpiresIn: string

  constructor(
    @Inject(ConfigService) private readonly _configService: ConfigService
  ) {
    const configService = this._configService
    this.jwtSecret =
      configService.get<string>('JWT_SECRET') ||
      process.env.JWT_SECRET ||
      'your-secret-key'
    this.jwtExpiresIn =
      configService.get<string>('JWT_EXPIRES_IN') ||
      process.env.JWT_EXPIRES_IN ||
      '24h'
  }

  /**
   * 登入驗證
   */
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto

    // 查找使用者
    const user = this.users.find(u => u.email === email)
    if (!user) {
      throw new UnauthorizedException('無效的電子郵件或密碼')
    }

    // 驗證密碼（這裡暫時跳過，因為是範例密碼）
    // 實際應用中應該使用 bcrypt.compare
    // const isPasswordValid = await bcrypt.compare(password, user.password)
    // if (!isPasswordValid) {
    //   throw new UnauthorizedException('無效的電子郵件或密碼')
    // }

    // 暫時允許任何密碼（僅用於開發測試）
    if (password !== 'admin123') {
      throw new UnauthorizedException('無效的電子郵件或密碼')
    }

    // 生成 JWT token
    const payload = {
      sub: user.id,
      email: user.email,
      name: user.name,
    }

    const token = jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn,
    } as jwt.SignOptions)

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    }
  }

  /**
   * 登出（驗證 token）
   */
  async logout(token: string) {
    try {
      // 驗證 token 是否有效
      jwt.verify(token, this.jwtSecret)
      return {
        success: true,
        message: '登出成功',
      }
    } catch {
      throw new UnauthorizedException('無效的 token')
    }
  }

  /**
   * 驗證 token
   */
  async validateToken(token: string) {
    try {
      const decoded = jwt.verify(token, this.jwtSecret)
      return {
        valid: true,
        user: decoded,
      }
    } catch {
      return {
        valid: false,
        error: 'Token 無效或已過期',
      }
    }
  }
}
