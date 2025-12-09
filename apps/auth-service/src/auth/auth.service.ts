import {
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import * as bcrypt from 'bcryptjs'
import * as jwt from 'jsonwebtoken'
import { Repository } from 'typeorm'

import { User } from '../users/entities/user.entity'

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name)
  private jwtSecret: string
  private jwtExpiresIn: string

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>
  ) {}

  onModuleInit() {
    // 使用 onModuleInit 鉤子來初始化配置
    // ConfigModule.forRoot() 已經將 .env 文件載入到 process.env 中
    // 直接使用 process.env 即可，不需要 ConfigService
    this.jwtSecret = process.env.JWT_SECRET || 'your-secret-key'
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '24h'
    this.logger.log('AuthService initialized')
  }

  /**
   * 驗證使用者（供 Passport Local Strategy 使用）
   */
  async validateUser(
    email: string,
    password: string
  ): Promise<{ id: string; email: string; name: string } | null> {
    const user = await this.userRepository.findOne({
      where: { email, isActive: true },
    })

    if (!user) {
      this.logger.warn(`User not found: ${email}`)
      return null
    }

    // 使用 bcrypt 驗證密碼
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      this.logger.warn(`Invalid password for user: ${email}`)
      return null
    }

    // 返回使用者資料（不包含密碼）
    const { password: _, ...result } = user
    this.logger.log(`User validated successfully: ${email}`)
    return result
  }

  /**
   * 登入驗證（供 Passport Local Strategy 使用後生成 token）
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
