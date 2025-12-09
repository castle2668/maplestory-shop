import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

export interface JwtPayload {
  sub: string
  email: string
  name: string
  iat?: number
  exp?: number
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    // 在 super() 調用時，configService 可能還沒初始化，所以先使用環境變數
    const jwtSecret =
      process.env.JWT_SECRET ||
      configService?.get<string>('JWT_SECRET') ||
      'your-secret-key'

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    })
  }

  async validate(payload: JwtPayload) {
    if (!payload.sub || !payload.email) {
      throw new UnauthorizedException('無效的 token')
    }
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
    }
  }
}
