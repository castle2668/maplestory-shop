import { Injectable, Optional } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as jwt from 'jsonwebtoken'

@Injectable()
export class AuthService {
  private readonly jwtSecret: string
  private readonly jwtExpiresIn: string

  constructor(@Optional() private readonly configService?: ConfigService) {
    // 在構造函數中，configService 可能還沒完全初始化，所以先使用環境變數作為備選
    this.jwtSecret =
      this.configService?.get<string>('JWT_SECRET') ||
      process.env.JWT_SECRET ||
      'your-secret-key'
    this.jwtExpiresIn =
      this.configService?.get<string>('JWT_EXPIRES_IN') ||
      process.env.JWT_EXPIRES_IN ||
      '24h'
  }

  /**
   * 生成 JWT token
   */
  async login(user: { id: string; email: string; name: string }) {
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
}
