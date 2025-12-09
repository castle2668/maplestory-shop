import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { Strategy } from 'passport-local'

import { AuthService } from '../auth.service'

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({
      usernameField: 'email', // 使用 email 作為使用者名稱欄位
    })
  }

  async validate(
    email: string,
    password: string
  ): Promise<{ id: string; email: string; name: string } | null> {
    const user = await this.authService.validateUser(email, password)
    if (!user) {
      throw new UnauthorizedException('無效的電子郵件或密碼')
    }
    return user
  }
}
