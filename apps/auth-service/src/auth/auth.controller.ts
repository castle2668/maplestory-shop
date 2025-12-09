import { Controller, Inject, Logger } from '@nestjs/common'
import { MessagePattern, Payload } from '@nestjs/microservices'

import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { LogoutDto } from './dto/logout.dto'

@Controller()
export class AuthController {
  private readonly logger = new Logger(AuthController.name)

  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @MessagePattern('auth.login')
  async login(@Payload() loginDto: LoginDto) {
    // 先驗證使用者
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password
    )
    if (!user) {
      throw new Error('無效的電子郵件或密碼')
    }
    // 然後生成 token
    return this.authService.login(user)
  }

  @MessagePattern('auth.logout')
  async logout(@Payload() logoutDto: LogoutDto) {
    return this.authService.logout(logoutDto.token)
  }

  @MessagePattern('auth.validate_token')
  async validateToken(@Payload() data: { token: string }) {
    return this.authService.validateToken(data.token)
  }

  @MessagePattern('auth.validate_user')
  async validateUser(@Payload() data: { email: string; password: string }) {
    return this.authService.validateUser(data.email, data.password)
  }
}
